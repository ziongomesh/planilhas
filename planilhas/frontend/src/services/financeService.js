import api from './api';
export const financeService = {
  list: (params) => api.get('/finance', { params }).then(r => r.data),
  create: (data) => api.post('/finance', data).then(r => r.data),
  remove: (id) => api.delete(`/finance/${id}`).then(r => r.data),
};
export const dashboardService = {
  summary: () => api.get('/dashboard').then(r => r.data),
};
export const reportsService = {
  get: (params) => api.get('/reports', { params }).then(r => r.data),
};
