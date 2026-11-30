import axios from 'axios';
import {
  ServiceAnalysis,
  PriceBenchmark,
  ServiceAgreement,
  BillComparison,
  CategoryInfo
} from '../types';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

export const sendChatQuery = async (payload: {
  conversation_id?: string;
  message: string;
  language: string;
  city?: string;
}) => {
  const resp = await api.post('/chat/query', payload);
  return resp.data;
};

export const getCategories = async (): Promise<CategoryInfo[]> => {
  const resp = await api.get('/categories');
  return resp.data;
};

export const getBenchmarks = async (category?: string, search?: string): Promise<PriceBenchmark[]> => {
  const params: Record<string, string> = {};
  if (category) params.category = category;
  if (search) params.search = search;
  const resp = await api.get('/pricing/benchmarks', { params });
  return resp.data;
};

export const getBenchmarkById = async (id: string): Promise<PriceBenchmark> => {
  const resp = await api.get(`/pricing/benchmarks/${id}`);
  return resp.data;
};

export const createServiceAgreement = async (data: {
  provider_name: string;
  provider_phone?: string;
  category: string;
  repair_summary: string;
  agreed_amount: number;
  labour_included: boolean;
  materials_included: boolean;
  date: string;
  warranty_period?: string;
  notes?: string;
}): Promise<ServiceAgreement> => {
  const resp = await api.post('/agreements', data);
  return resp.data;
};

export const getAgreements = async (): Promise<ServiceAgreement[]> => {
  const resp = await api.get('/agreements');
  return resp.data;
};

export const compareBill = async (data: {
  agreement_id: string;
  final_amount: number;
  bill_image_base64?: string;
  line_items?: Array<{ name: string; cost: number }>;
  notes?: string;
}): Promise<BillComparison> => {
  const resp = await api.post('/agreements/compare-bill', data);
  return resp.data;
};

export default api;
