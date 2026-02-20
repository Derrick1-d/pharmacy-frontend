import api from './axios';

export const getInventory = () => api.get('/inventory');

export const addStock = (data: {
  drugId: string;
  batchCode: string;
  expiryDate: string;
  quantity: number;
  costPrice: number;
}) => api.post('/inventory/add', data);

export const updateStock = (id: string, data: {
  expiryDate?: string;
  quantity?: number;
  costPrice?: number;
}) => api.put(`/inventory/${id}`, data); 


export const deleteStock = (id: string) => api.delete(`/inventory/${id}`); 