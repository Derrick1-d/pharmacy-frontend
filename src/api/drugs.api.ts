import api from './axios';

export const getDrugs = () => api.get('/drugs');

export const updateDrug = (id: string, data: any) => {
  return api.patch(`/drugs/${id}`, data);
};

export const createDrug = (data: {
  name: string;
  batchCode: string;
  dosageForm: string;
  strength: string;
  sellingPrice: number;
  reorderLevel: number;
}) => api.post('/drugs', data);

export const deleteDrug = (id: string) =>
  api.delete(`/drugs/${id}`);
