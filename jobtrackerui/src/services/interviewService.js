import api from './api';
import { applicationService } from './applicationService';

export const interviewService = {
  async forApplication(applicationId) {
    const { data } = await api.get(`/applications/${applicationId}/interviews`);
    return data;
  },
  async get(id) {
    const { data } = await api.get(`/interviews/${id}`);
    return data;
  },
  async create(applicationId, payload) {
    const { data } = await api.post(`/applications/${applicationId}/interviews`, payload);
    return data;
  },
  async update(id, payload) {
    const { data } = await api.put(`/interviews/${id}`, payload);
    return data;
  },
  async remove(id) {
    await api.delete(`/interviews/${id}`);
  },
  async all(knownApplications) {
    const applications = knownApplications || await applicationService.all();
    const nested = [];
    for (let index = 0; index < applications.length; index += 5) {
      const batch = applications.slice(index, index + 5);
      nested.push(...await Promise.all(batch.map(async (application) => {
        const interviews = await this.forApplication(application.id);
        return interviews.map((interview) => ({ ...interview, companyName: application.companyName, jobRole: application.jobRole }));
      })));
    }
    return nested.flat().sort((a, b) => new Date(a.interviewDateTime) - new Date(b.interviewDateTime));
  },
};
