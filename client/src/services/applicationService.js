import api from './api';

export const applicationService = {
  async getAll(params = {}) {
    const cleaned = Object.fromEntries(
      Object.entries(params).filter(([, val]) => val !== '' && val !== undefined && val !== null)
    );
    const { data } = await api.get('/applications', { params: cleaned });
    return data.data;
  },
  async getStats() {
    const { data } = await api.get('/applications/stats');
    return data.data;
  },
  async create(payload) {
    const { data } = await api.post('/applications', payload);
    return data.data.application;
  },
  async update(id, payload) {
    const { data } = await api.put(`/applications/${id}`, payload);
    return data.data.application;
  },
  async updateStatus(id, status, note = '') {
    const { data } = await api.patch(`/applications/${id}/status`, { status, note });
    return data.data.application;
  },
  async remove(id) {
    const { data } = await api.delete(`/applications/${id}`);
    return data.data;
  },
};
