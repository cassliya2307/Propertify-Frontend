import { get, post, put, patch, del } from '../../services/httpClient.js';

export const verificationsApi = {
  list:        (params)    => get('/verifications', { params }),
  getById:     (id)        => get(`/verifications/${id}`),
  create:      (payload)   => post('/verifications', { body: payload }),
  update:      (id, p)     => put(`/verifications/${id}`, { body: p }),
  approve:     (id, note)  => patch(`/verifications/${id}/approve`, { body: { note } }),
  reject:      (id, note)  => patch(`/verifications/${id}/reject`,  { body: { note } }),
  assign:      (id, offId) => patch(`/verifications/${id}/assign`,  { body: { officerId: offId } }),
  addComment:  (id, text)  => post(`/verifications/${id}/comments`, { body: { text } }),
  timeline:    (id)        => get(`/verifications/${id}/timeline`),
  myList:      (params)    => get('/verifications/my', { params }),
  stats:       ()          => get('/verifications/stats'),
};
