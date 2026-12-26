import api from './api.js';

export const getApplications = async (params = {}) => {
  const cleanParams = {};

  if (params.search && params.search.trim()) {
    cleanParams.search = params.search.trim();
  }
  if (params.status && params.status !== 'All') {
    cleanParams.status = params.status;
  }
  if (params.jobType && params.jobType !== 'All') {
    cleanParams.jobType = params.jobType;
  }
  if (params.sort) {
    cleanParams.sort = params.sort;
  }
  if (params.limit) {
    cleanParams.limit = params.limit;
  }

  const { data } = await api.get('/applications', { params: cleanParams });
  return data;
};

export const getApplicationStats = async () => {
  const { data } = await api.get('/applications/stats');
  return data;
};

export const getApplicationById = async (id) => {
  const { data } = await api.get(`/applications/${id}`);
  return data;
};

export const createApplication = async (payload) => {
  const { data } = await api.post('/applications', payload);
  return data;
};

export const updateApplication = async (id, payload) => {
  const { data } = await api.put(`/applications/${id}`, payload);
  return data;
};

export const deleteApplication = async (id) => {
  const { data } = await api.delete(`/applications/${id}`);
  return data;
};
