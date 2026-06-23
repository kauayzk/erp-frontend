import axios from 'axios';

export const api = axios.create({
  baseURL: 'https://erp-backend-3rgo.onrender.com',
  // baseURL: 'http://localhost:3333',
});