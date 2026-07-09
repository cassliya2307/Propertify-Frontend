// Application-wide constants

export const APP_NAME    = 'PROPERTIFY';
export const APP_TAGLINE = 'Multi-Purpose Verification Agency';

// ── Storage keys ──────────────────────────────────────────────────────────────
export const STORAGE_KEYS = {
  AUTH_USER:     'propertify_auth_user',
  ACCESS_TOKEN:  'propertify_access_token',
  REFRESH_TOKEN: 'propertify_refresh_token',
  THEME:         'propertify_theme',
  SIDEBAR_STATE: 'propertify_sidebar',
};

// ── API ───────────────────────────────────────────────────────────────────────
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1';
export const API_TIMEOUT  = 15000;

// ── User roles ────────────────────────────────────────────────────────────────
export const ROLES = {
  ADMIN:     'admin',
  OFFICER:   'officer',
  INSPECTOR: 'inspector',
  LAWYER:    'lawyer',
  REGISTRY:  'registry',
  BUYER:     'buyer',
  SELLER:    'seller',
  CUSTOMER:  'customer',
};

// ── Role display labels ───────────────────────────────────────────────────────
export const ROLE_LABELS = {
  [ROLES.ADMIN]:     'Platform Admin',
  [ROLES.OFFICER]:   'Verification Officer',
  [ROLES.INSPECTOR]: 'Site Inspector',
  [ROLES.LAWYER]:    'Legal Counsel',
  [ROLES.REGISTRY]:  'Registry Officer',
  [ROLES.BUYER]:     'Buyer',
  [ROLES.SELLER]:    'Seller',
  [ROLES.CUSTOMER]:  'Customer',
};

// ── Role badge color variants ─────────────────────────────────────────────────
export const ROLE_VARIANTS = {
  [ROLES.ADMIN]:     'admin',
  [ROLES.OFFICER]:   'officer',
  [ROLES.INSPECTOR]: 'inspector',
  [ROLES.LAWYER]:    'lawyer',
  [ROLES.REGISTRY]:  'registry',
  [ROLES.BUYER]:     'buyer',
  [ROLES.SELLER]:    'seller',
  [ROLES.CUSTOMER]:  'default',
};

// ── Where each role lands after login ─────────────────────────────────────────
export const ROLE_HOME = {
  [ROLES.ADMIN]:     '/admin',
  [ROLES.OFFICER]:   '/officer',
  [ROLES.INSPECTOR]: '/inspector',
  [ROLES.LAWYER]:    '/lawyer',
  [ROLES.REGISTRY]:  '/registry',
  [ROLES.BUYER]:     '/buyer',
  [ROLES.SELLER]:    '/seller',
  [ROLES.CUSTOMER]:  '/dashboard',
};

// ── Pagination ────────────────────────────────────────────────────────────────
export const DEFAULT_PAGE      = 1;
export const DEFAULT_PAGE_SIZE = 10;
export const PAGE_SIZE_OPTIONS = [10, 25, 50, 100];

// ── Status values ─────────────────────────────────────────────────────────────
export const USER_STATUSES   = ['active', 'inactive', 'suspended'];
export const PROP_STATUSES   = ['available', 'pending', 'verified', 'rejected', 'sold'];
export const VERIF_STATUSES  = ['pending', 'in-review', 'verified', 'rejected'];
export const POLICY_STATUSES = ['active', 'expired', 'cancelled', 'claimed'];
export const CLAIM_STATUSES  = ['submitted', 'under-review', 'approved', 'rejected', 'paid'];
export const SURVEY_STATUSES = ['pending', 'in-progress', 'completed', 'overdue'];
export const CASE_STATUSES   = ['open', 'in-review', 'closed', 'escalated'];
export const RECORD_STATUSES = ['pending', 'verified', 'rejected'];
export const DOC_TYPES       = ['title-deed', 'survey-plan', 'coo', 'deedsplan', 'receipt', 'other'];

// ── Status display labels ─────────────────────────────────────────────────────
export const STATUS_LABELS = {
  active:       'Active',
  inactive:     'Inactive',
  suspended:    'Suspended',
  available:    'Available',
  pending:      'Pending',
  verified:     'Verified',
  rejected:     'Rejected',
  sold:         'Sold',
  'in-review':  'In Review',
  approved:     'Approved',
  paid:         'Paid',
  submitted:    'Submitted',
  cancelled:    'Cancelled',
  claimed:      'Claimed',
  expired:      'Expired',
  'in-progress':'In Progress',
  completed:    'Completed',
  overdue:      'Overdue',
  open:         'Open',
  closed:       'Closed',
  escalated:    'Escalated',
  'under-review':'Under Review',
};

// ── Status color variants (maps to CSS classes / design tokens) ──────────────
export const STATUS_VARIANTS = {
  active:        'success',
  verified:      'success',
  approved:      'success',
  paid:          'success',
  completed:     'success',
  available:     'success',

  pending:       'warning',
  'in-review':   'warning',
  'under-review':'warning',
  submitted:     'warning',
  open:          'warning',
  'in-progress': 'warning',

  rejected:      'danger',
  suspended:     'danger',
  cancelled:     'danger',
  overdue:       'danger',
  escalated:     'danger',

  inactive:      'muted',
  expired:       'muted',
  sold:          'muted',
  claimed:       'muted',
  closed:        'muted',
};

// ── Notification types ────────────────────────────────────────────────────────
export const NOTIFICATION_TYPES = {
  INFO:    'info',
  SUCCESS: 'success',
  WARNING: 'warning',
  ERROR:   'error',
  SYSTEM:  'system',
};

// ── Property types ────────────────────────────────────────────────────────────
export const PROPERTY_TYPES = [
  'residential',
  'commercial',
  'land',
  'industrial',
  'mixed-use',
];

// ── Trust score thresholds ────────────────────────────────────────────────────
export const TRUST_SCORE = {
  LOW_THRESHOLD:    40,
  MEDIUM_THRESHOLD: 70,
  LOW_LABEL:    'Low Risk',
  MEDIUM_LABEL: 'Medium Risk',
  HIGH_LABEL:   'High Risk',
};

// ── File upload limits ────────────────────────────────────────────────────────
export const UPLOAD = {
  MAX_FILE_SIZE_MB: 10,
  ACCEPTED_DOC_TYPES: ['.pdf', '.doc', '.docx', '.jpg', '.jpeg', '.png'],
  ACCEPTED_IMAGE_TYPES: ['.jpg', '.jpeg', '.png', '.webp'],
};

// ── Date/time formats ─────────────────────────────────────────────────────────
export const DATE_FORMAT = {
  DISPLAY: 'DD MMM YYYY',
  API:     'YYYY-MM-DD',
  FULL:    'DD MMM YYYY, HH:mm',
};
