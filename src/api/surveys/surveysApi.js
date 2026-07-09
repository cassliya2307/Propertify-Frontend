import { get, post, put, patch } from '../../services/httpClient.js';

export const surveysApi = {
  list:       (params)    => get('/surveys', { params }),
  getById:    (id)        => get(`/surveys/${id}`),
  create:     (payload)   => post('/surveys', { body: payload }),
  update:     (id, p)     => put(`/surveys/${id}`, { body: p }),
  submit:     (id, data)  => patch(`/surveys/${id}/submit`, { body: data }),
  myAssigned: (params)    => get('/surveys/my-assigned', { params }),
};
