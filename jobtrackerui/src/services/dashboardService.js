import api from './api';

export const dashboardService = {
  async summary() {
    const { data } = await api.get('/dashboard/summary');
    return data;
  },
  async statusStatistics() {
    const { data } = await api.get('/dashboard/status-statistics');
    return data;
  },
  async monthlyStatistics() {
    const { data } = await api.get('/dashboard/monthly-statistics');
    return data;
  },
};
