import api from './axios';

export const loginAdmin = (data: {
  email: string;
  password: string;
}) => {
  return api.post('/auth/login', data);
};
