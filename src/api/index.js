/**
 * Centralized API barrel export
 *
 * Import all API services from here:
 *   import { usersApi, propertiesApi, authApi } from '@/api';
 *
 * This isolates consumers from the folder structure and makes
 * future refactors (e.g. grouping by domain) non-breaking.
 */

export { authApi }          from './auth/authApi.js';
export { usersApi }         from './users/usersApi.js';
export { propertiesApi }    from './properties/propertiesApi.js';
export { verificationsApi } from './verifications/verificationsApi.js';
export { documentsApi }     from './documents/documentsApi.js';
export { paymentsApi }      from './payments/paymentsApi.js';
export { insuranceApi }     from './insurance/insuranceApi.js';
export { claimsApi }        from './claims/claimsApi.js';
export { notificationsApi } from './notifications/notificationsApi.js';
export { trustScoresApi }   from './trustScores/trustScoresApi.js';
export { surveysApi }       from './surveys/surveysApi.js';
export { legalApi }         from './legal/legalApi.js';
export { registryApi }      from './registry/registryApi.js';
export { reportsApi }       from './reports/reportsApi.js';
export { adminApi }         from './admin/adminApi.js';
