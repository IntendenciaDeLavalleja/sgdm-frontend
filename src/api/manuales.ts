import { apiClient } from './client';
import type {
  Manual,
  ManualesListResponse,
  ManualesFiltros,
} from '../types';

export interface ManualesQueryParams {
  page?: number;
  per_page?: number;
  search?: string;
  tipo?: string;
  categoria?: string;
  marca?: string;
  modelo?: string;
  anio?: number;
  solo_activos?: boolean;
}

export const manualesApi = {
  list: async (params: ManualesQueryParams = {}): Promise<ManualesListResponse> => {
    const res = await apiClient.get<ManualesListResponse>('/api/manuales', { params });
    return res.data;
  },

  filtros: async (): Promise<ManualesFiltros> => {
    const res = await apiClient.get<ManualesFiltros>('/api/manuales/filtros');
    return res.data;
  },

  get: async (id: number): Promise<Manual> => {
    const res = await apiClient.get<{ manual: Manual }>(`/api/manuales/${id}`);
    return res.data.manual;
  },

  /**
   * Descarga el PDF como Blob para mostrarlo en un visor embebido sin
   * exponer el token JWT en la URL.
   */
  getFileBlobUrl: async (id: number): Promise<string> => {
    const res = await apiClient.get(`/api/manuales/${id}/archivo`, {
      responseType: 'blob',
    });
    return URL.createObjectURL(res.data as Blob);
  },
};
