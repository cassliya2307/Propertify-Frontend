import { get, post, del } from '../../services/httpClient.js';

export const documentsApi = {
  list:      (params)         => get('/documents', { params }),
  getById:   (id)             => get(`/documents/${id}`),
  upload:    (propertyId, fd) => post(`/documents/upload/${propertyId}`, { body: fd }),
  delete:    (id)             => del(`/documents/${id}`),
  download:  (id)             => get(`/documents/${id}/download`),
  byProperty:(propId, params) => get(`/documents/property/${propId}`, { params }),
};
