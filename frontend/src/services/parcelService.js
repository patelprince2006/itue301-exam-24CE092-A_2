import api from './api';

export const fetchHubs = async (operationalOnly = false) => {
  const query = operationalOnly ? '?operational=true' : '';
  const response = await api.get(`/hubs${query}`);
  return {
    ...response.data,
    cacheHeader: response.headers['x-cache'] || (response.data.cached ? 'HIT' : 'MISS'),
  };
};

export const createHub = async (payload) => {
  const { data } = await api.post('/hubs', payload);
  return data;
};

export const updateHub = async (id, payload) => {
  const { data } = await api.put(`/hubs/${id}`, payload);
  return data;
};

export const deleteHub = async (id) => {
  const { data } = await api.delete(`/hubs/${id}`);
  return data;
};

export const bookParcel = async (payload) => {
  const { data } = await api.post('/parcels', payload);
  return data;
};

export const fetchMyParcels = async () => {
  const { data } = await api.get('/parcels/my');
  return data;
};

export const fetchAllParcels = async (status = 'all') => {
  const query = status && status !== 'all' ? `?status=${encodeURIComponent(status)}` : '';
  const { data } = await api.get(`/parcels${query}`);
  return data;
};

export const fetchParcelById = async (id) => {
  const { data } = await api.get(`/parcels/${id}`);
  return data;
};

export const trackParcel = async (trackingId) => {
  const { data } = await api.get(`/parcels/track/${encodeURIComponent(trackingId.trim())}`);
  return data;
};

export const cancelParcel = async (idOrTrackingId) => {
  const { data } = await api.patch(`/parcels/${encodeURIComponent(idOrTrackingId)}/cancel`);
  return data;
};

export const updateParcelStatus = async (idOrTrackingId, payload) => {
  const { data } = await api.patch(
    `/parcels/${encodeURIComponent(idOrTrackingId)}/status`,
    payload
  );
  return data;
};

export const fetchAdminDashboard = async () => {
  const { data } = await api.get('/admin/dashboard');
  return data;
};

export const fetchAdminUsers = async (role = '') => {
  const query = role ? `?role=${encodeURIComponent(role)}` : '';
  const { data } = await api.get(`/admin/users${query}`);
  return data;
};

export const createAdminUser = async (payload) => {
  const { data } = await api.post('/admin/users', payload);
  return data;
};

export const updateAdminUser = async (id, payload) => {
  const { data } = await api.put(`/admin/users/${id}`, payload);
  return data;
};

export const deleteAdminUser = async (id) => {
  const { data } = await api.delete(`/admin/users/${id}`);
  return data;
};

export const fetchAdminParcels = async (status = 'all') => {
  const query = status && status !== 'all' ? `?status=${encodeURIComponent(status)}` : '';
  const { data } = await api.get(`/admin/parcels${query}`);
  return data;
};
