import api from './axios';

export const getSuppliers = () => api.get('/suppliers');

export const updateSupplier = (id: string, data: any) => {
  return api.patch(`/suppliers/${id}`, data);
};

export const createSupplier = (data: {
  name: string;
  phone: string;
  email?: string;
  address?: string;
}) => api.post('/suppliers', data);

export const deleteSupplier = (id: string) =>
  api.delete(`/suppliers/${id}`);
