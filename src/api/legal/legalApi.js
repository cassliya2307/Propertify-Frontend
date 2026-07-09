import { get, post, put, patch } from '../../services/httpClient.js';

export const legalApi = {
  listCases:    (params)      => get('/legal/cases', { params }),
  getCaseById:  (id)          => get(`/legal/cases/${id}`),
  createCase:   (payload)     => post('/legal/cases', { body: payload }),
  updateCase:   (id, p)       => put(`/legal/cases/${id}`, { body: p }),
  closeCase:    (id, outcome) => patch(`/legal/cases/${id}/close`, { body: { outcome } }),
  myAssigned:   (params)      => get('/legal/cases/my-assigned', { params }),
  documents:    (caseId)      => get(`/legal/cases/${caseId}/documents`),
  stats:        ()            => get('/legal/stats'),
};
