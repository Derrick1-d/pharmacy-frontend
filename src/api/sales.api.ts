import api from './axios';

export const getSales = () => api.get('/sales');

export const createSale = (data: {
  items: {
    drugId: string;
    quantity: number;
  }[];
  paymentMethod: string;
}) => api.post('/sales', data);
