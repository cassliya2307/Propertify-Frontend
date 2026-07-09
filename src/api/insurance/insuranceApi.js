import { get, post, put, patch } from '../../services/httpClient.js';

export const insuranceApi = {
  // Policies
  listPolicies:   (params)      => get('/insurance/policies', { params }),
  getPolicyById:  (id)          => get(`/insurance/policies/${id}`),
  createPolicy:   (payload)     => post('/insurance/policies', { body: payload }),
  updatePolicy:   (id, p)       => put(`/insurance/policies/${id}`, { body: p }),
  cancelPolicy:   (id, reason)  => patch(`/insurance/policies/${id}/cancel`, { body: { reason } }),
  myPolicies:     (params)      => get('/insurance/policies/my', { params }),

  // Claims
  listClaims:     (params)      => get('/insurance/claims', { params }),
  getClaimById:   (id)          => get(`/insurance/claims/${id}`),
  submitClaim:    (payload)     => post('/insurance/claims', { body: payload }),
  updateClaim:    (id, p)       => put(`/insurance/claims/${id}`, { body: p }),
  approveClaim:   (id, note)    => patch(`/insurance/claims/${id}/approve`, { body: { note } }),
  rejectClaim:    (id, note)    => patch(`/insurance/claims/${id}/reject`,  { body: { note } }),
  myClaims:       (params)      => get('/insurance/claims/my', { params }),

  // Stats
  stats:          ()            => get('/insurance/stats'),
};
