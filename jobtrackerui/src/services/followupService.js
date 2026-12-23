import api from './api';

export const followupService = {
  async list() {
    const { data } = await api.get('/follow-ups');
    return data;
  },
  async upcoming() {
    const { data } = await api.get('/follow-ups/upcoming');
    return data;
  },
  async overdue() {
    const { data } = await api.get('/follow-ups/overdue');
    return data;
  },
  async create(applicationId, payload) {
    const { data } = await api.post(`/applications/${applicationId}/follow-ups`, payload);
    return data;
  },
  async update(id, payload) {
    const { data } = await api.put(`/follow-ups/${id}`, payload);
    return data;
  },
  async complete(id) {
    const { data } = await api.patch(`/follow-ups/${id}/complete`);
    return data;
  },
  async remove(id) {
    await api.delete(`/follow-ups/${id}`);
  },
};
