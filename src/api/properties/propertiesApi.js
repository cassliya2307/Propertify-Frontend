import { get, post, put, patch, del } from '../../services/httpClient.js';

export const propertiesApi = {
  list:       (params) => get('/properties', { params }),
  getById:    (id)     => get(`/properties/${id}`),
  create:     (payload)=> post('/properties', { body: payload }),
  update:     (id, p)  => put(`/properties/${id}`, { body: p }),
  delete:     (id)     => del(`/properties/${id}`),
  myList:     (params) => get('/properties/my', { params }),
  documents:  (id)     => get(`/properties/${id}/documents`),
  trustScore: (id)     => get(`/properties/${id}/trust-score`),
};
