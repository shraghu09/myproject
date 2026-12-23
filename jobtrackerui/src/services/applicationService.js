import api from './api';

export const applicationService = {
  async list(params = {}) {
    const { data } = await api.get('/applications', { params });
    return data;
  },
  async get(id) {
    const { data } = await api.get(`/applications/${id}`);
    return data;
  },
  async create(payload) {
    const { data } = await api.post('/applications', payload);
    return data;
  },
  async update(id, payload) {
    const { data } = await api.put(`/applications/${id}`, payload);
    return data;
  },
  async updateStatus(id, status) {
    const { data } = await api.patch(`/applications/${id}/status`, { status });
    return data;
  },
  async statusHistory(id) {
    const { data } = await api.get(`/applications/${id}/status-history`);
    return data;
  },
  async remove(id) {
    await api.delete(`/applications/${id}`);
  },
  async all() {
    const first = await this.list({ page: 0, size: 100, sortBy: 'appliedDate', direction: 'DESC' });
    const results = [first];
    for (let page = 1; page < first.totalPages; page += 5) {
      const batch = Array.from({ length: Math.min(5, first.totalPages - page) }, (_, index) => page + index);
      results.push(...await Promise.all(batch.map((number) => this.list({ page: number, size: 100, sortBy: 'appliedDate', direction: 'DESC' }))));
    }
    return results.flatMap((page) => page.content || []);
  },
};
