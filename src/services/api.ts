import axios from 'axios';

export const api = axios.create({
  baseURL: process.env.API_URL ||  'https://9866e1f5995f.ngrok-free.app',
})