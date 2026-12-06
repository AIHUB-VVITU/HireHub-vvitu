/**
 * Social profile helpers: UI stores usernames; DB/API keep full URLs for links.
 */

export const SOCIAL_PLATFORMS = {
  linkedin: {
    label: 'LinkedIn',
    prefix: 'linkedin.com/in/',
    baseUrl: 'https://www.linkedin.com/in/',
    placeholder: 'your-username',
  },
  github: {
    label: 'GitHub',
    prefix: 'github.com/',
    baseUrl: 'https://github.com/',
    placeholder: 'username',
  },
  twitter: {
    label: 'Twitter / X',
    prefix: 'x.com/',
    baseUrl: 'https://x.com/',
    placeholder: 'username',
  },
  leetcode: {
    label: 'LeetCode',
    prefix: 'leetcode.com/u/',
    baseUrl: 'https://leetcode.com/u/',
    placeholder: 'username',
  },
  youtube: {
    label: 'YouTube',
    prefix: 'youtube.com/@',
    baseUrl: 'https://www.youtube.com/@',
    placeholder: 'channel',
  },
  portfolio: {
    label: 'Portfolio',
    prefix: 'https://',
    baseUrl: '',
    placeholder: 'yoursite.com',
    isFullSite: true,
  },
};

const stripUsername = (value, platform) => {
  const raw = String(value || '').trim();
  if (!raw) return '';

  const meta = SOCIAL_PLATFORMS[platform];
  if (!meta) return raw;

  if (meta.isFullSite) {
    return raw.replace(/^https?:\/\//i, '').replace(/\/$/, '');
  }

  try {
    const withProto = /^https?:\/\//i.test(raw) ? raw : `https://${raw.replace(/^\/+/, '')}`;
    const url = new URL(withProto);
    const host = url.hostname.replace(/^www\./, '');
    let path = url.pathname.replace(/^\/+|\/+$/g, '');

    if (platform === 'linkedin') {
      path = path.replace(/^in\//i, '');
    }
    if (platform === 'leetcode') {
      path = path.replace(/^(u|username)\//i, '');
    }
    if (platform === 'youtube') {
      path = path.replace(/^@/, '');
      if (path.startsWith('channel/') || path.startsWith('c/') || path.startsWith('user/')) {
        return path; // keep as-is if not @handle style
      }
    }
    if (platform === 'twitter' && (host.includes('twitter.com') || host.includes('x.com'))) {
      return path.split('/')[0] || '';
    }
    if (host.includes(meta.prefix.split('/')[0].replace('www.', '')) || raw.includes(meta.prefix)) {
      return path.split('/')[0].replace(/^@/, '') || raw.replace(/^@/, '');
    }
  } catch {
    // fall through
  }

  return raw
    .replace(/^https?:\/\//i, '')
    .replace(/^(www\.)?/i, '')
    .replace(new RegExp(`^${meta.prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'i'), '')
    .replace(/^@/, '')
    .replace(/\/$/, '')
    .split('/')[0];
};

export const socialValueToUsername = (platform, value) => stripUsername(value, platform);

export const socialUsernameToUrl = (platform, username) => {
  const handle = String(username || '').trim().replace(/^@/, '');
  if (!handle) return '';

  const meta = SOCIAL_PLATFORMS[platform];
  if (!meta) return handle;

  if (meta.isFullSite) {
    if (/^https?:\/\//i.test(handle)) return handle;
    return `https://${handle.replace(/^\/+/, '')}`;
  }

  // Already a full URL? normalize via strip then rebuild
  if (/^https?:\/\//i.test(handle) || handle.includes('/')) {
    const cleaned = stripUsername(handle, platform);
    if (!cleaned) return '';
    return `${meta.baseUrl}${cleaned.replace(/^@/, '')}`;
  }

  return `${meta.baseUrl}${handle}`;
};

export const socialLinksToFormValues = (links = {}) => ({
  linkedin: socialValueToUsername('linkedin', links.linkedin),
  github: socialValueToUsername('github', links.github),
  twitter: socialValueToUsername('twitter', links.twitter),
  leetcode: socialValueToUsername('leetcode', links.leetcode),
  youtube: socialValueToUsername('youtube', links.youtube),
  portfolio: socialValueToUsername('portfolio', links.portfolio),
});

export const socialFormValuesToPayload = (links = {}) => ({
  linkedin: socialUsernameToUrl('linkedin', links.linkedin),
  github: socialUsernameToUrl('github', links.github),
  twitter: socialUsernameToUrl('twitter', links.twitter),
  leetcode: socialUsernameToUrl('leetcode', links.leetcode),
  youtube: socialUsernameToUrl('youtube', links.youtube),
  portfolio: socialUsernameToUrl('portfolio', links.portfolio),
});
