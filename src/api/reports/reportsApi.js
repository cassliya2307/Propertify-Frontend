import { get, post } from '../../services/httpClient.js';

export const reportsApi = {
  // Pre-built reports
  platformSummary:  (params) => get('/reports/platform-summary', { params }),
  verificationStats:(params) => get('/reports/verifications',    { params }),
  userGrowth:       (params) => get('/reports/user-growth',      { params }),
  propertyStats:    (params) => get('/reports/properties',       { params }),
  insuranceStats:   (params) => get('/reports/insurance',        { params }),
  revenueReport:    (params) => get('/reports/revenue',          { params }),
  auditLogs:        (params) => get('/reports/audit-logs',       { params }),

  // Custom / exported
  generate:   (payload)      => post('/reports/generate', { body: payload }),
  export:     (type, params) => get(`/reports/export/${type}`, { params }),
};
