import api from './axios';

export const getPurchases = () => {
  return api.get('/purchases');
};

export const addPurchase = (data: {
  supplierId: string;
  items: {
    drugId: string;
    batchCode: string;
    expiryDate: string;
    quantity: number;
    unitCost: number;
  }[];
}) => {
  return api.post('/purchases', data);
};
