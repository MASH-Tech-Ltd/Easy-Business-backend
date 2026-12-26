export const RESERVED_SUBDOMAINS = new Set<string>([
  'www',
  'merchant',
  'merchants',
  'admin',
  'adminsec',
  'backapi',
  'api',
  'cdn',
  'media',
  'affiliate',
  'affiliates',
  'partner',
  'partners',
  'mail',
  'webmail',
  'smtp',
  'imap',
  'pop',
  'ftp',
  'ws',
  'wss',
  'socket',
  'main',
  'app',
  'dashboard',
  'super',
  'superadmin',
  'support',
  'help',
  'blog',
  'status',
  'docs',
  'static',
  'assets',
  'billing',
  'pay',
  'payment',
  'payments',
  'auth',
  'login',
  'register',
  'signup',
  'signin',
  'masheco',
  'root',
  'system',
  'localhost',
  'ns1',
  'ns2',
  'cpanel',
  'whm',
  'store',
  'shop',
  'demo',
  'test',
  'staging',
  'dev',
  'prod',
  'beta',
  'portal',
  'secure',
  'account',
  'accounts',
  'files',
  'images',
  'img',
  'upload',
  'uploads',
]);

export const SUBDOMAIN_MIN_LENGTH = 3;
export const SUBDOMAIN_MAX_LENGTH = 40;

export const normalizeSubdomain = (raw: string): string => {
  return (raw || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
};

export const deriveSubdomainFromStoreName = (storeName: string): string => {
  return (storeName || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '')
    .slice(0, 32);
};

export interface SubdomainValidationResult {
  valid: boolean;
  normalized: string;
  code?: 'EMPTY' | 'TOO_SHORT' | 'TOO_LONG' | 'INVALID_FORMAT' | 'RESERVED';
  message?: string;
}

export const validateSubdomainFormat = (raw: string): SubdomainValidationResult => {
  const trimmed = (raw || '').toLowerCase().trim();
  if (!trimmed) {
    return {
      valid: false,
      normalized: '',
      code: 'EMPTY',
      message: 'Subdomain is required.',
    };
  }

  // Reject invalid characters or leading/trailing/consecutive hyphens explicitly
  if (!/^[a-z0-9-]+$/.test(trimmed) || trimmed.startsWith('-') || trimmed.endsWith('-') || /--/.test(trimmed)) {
    const normalized = normalizeSubdomain(trimmed).slice(0, SUBDOMAIN_MAX_LENGTH);
    if (trimmed.length < SUBDOMAIN_MIN_LENGTH) {
      return {
        valid: false,
        normalized,
        code: 'TOO_SHORT',
        message: `Subdomain must be at least ${SUBDOMAIN_MIN_LENGTH} characters long.`,
      };
    }
    return {
      valid: false,
      normalized,
      code: 'INVALID_FORMAT',
      message: 'Use only lowercase letters (a-z), numbers (0-9), and single hyphens (cannot start or end with a hyphen).',
    };
  }

  if (trimmed.length < SUBDOMAIN_MIN_LENGTH) {
    return {
      valid: false,
      normalized: trimmed,
      code: 'TOO_SHORT',
      message: `Subdomain must be at least ${SUBDOMAIN_MIN_LENGTH} characters long.`,
    };
  }

  if (trimmed.length > SUBDOMAIN_MAX_LENGTH) {
    return {
      valid: false,
      normalized: trimmed.slice(0, SUBDOMAIN_MAX_LENGTH),
      code: 'TOO_LONG',
      message: `Subdomain must be at most ${SUBDOMAIN_MAX_LENGTH} characters long.`,
    };
  }

  if (RESERVED_SUBDOMAINS.has(trimmed)) {
    return {
      valid: false,
      normalized: trimmed,
      code: 'RESERVED',
      message: 'This subdomain is reserved by the platform.',
    };
  }

  return {
    valid: true,
    normalized: trimmed,
  };
};
