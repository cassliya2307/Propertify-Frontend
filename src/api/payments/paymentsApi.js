import { get, post } from '../../services/httpClient.js';

export const paymentsApi = {
  list:       (params)         => get('/payments', { params }),
  getById:    (id)             => get(`/payments/${id}`),
  initiate:   (payload)        => post('/payments/initiate', { body: payload }),
  verify:     (ref)            => post('/payments/verify',   { body: { reference: ref } }),
  myPayments: (params)         => get('/payments/my', { params }),
  receipt:    (id)             => get(`/payments/${id}/receipt`),
  stats:      ()               => get('/payments/stats'),
};
