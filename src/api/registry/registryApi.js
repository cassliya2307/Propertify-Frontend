import { get, post, patch } from '../../services/httpClient.js';

export const registryApi = {
  search:        (params)      => get('/registry/search', { params }),
  getRecord:     (id)          => get(`/registry/records/${id}`),
  submitRecord:  (payload)     => post('/registry/records', { body: payload }),
  verifyRecord:  (id, note)    => patch(`/registry/records/${id}/verify`,  { body: { note } }),
  rejectRecord:  (id, note)    => patch(`/registry/records/${id}/reject`,  { body: { note } }),
  myQueue:       (params)      => get('/registry/my-queue', { params }),
  stats:         ()            => get('/registry/stats'),
};
