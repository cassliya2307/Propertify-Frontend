import { get, post } from '../../services/httpClient.js';

export const trustScoresApi = {
  getByProperty: (propertyId)  => get(`/trust-scores/property/${propertyId}`),
  getByUser:     (userId)      => get(`/trust-scores/user/${userId}`),
  calculate:     (propertyId)  => post(`/trust-scores/calculate/${propertyId}`, {}),
  history:       (propertyId)  => get(`/trust-scores/property/${propertyId}/history`),
  leaderboard:   (params)      => get('/trust-scores/leaderboard', { params }),
};
