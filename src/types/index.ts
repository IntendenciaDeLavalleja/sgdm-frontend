// ─── Auth ─────────────────────────────────────────────────────────────────────

export interface User {
  id: number;
  name: string;
  email: string;
  role: 'super_admin' | 'admin' | 'user';
  unit_id: number | null;
  unit_name: string | null;
  is_active: boolean;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  requires_2fa: boolean;
  pending_token: string;
}

export interface Verify2FARequest {
  code: string;
}

export interface Verify2FAResponse {
  access_token: string;
  user: User;
}

// ─── Books ───────────────────────────────────────────────────────────────────

export type AvailabilityFilter = 'all' | 'available' | 'unavailable';

export interface Book {
  id: number;
  title: string;
  author: string;
  isbn: string | null;
  genre: string | null;
  year: number | null;
  publisher: string | null;
  total_copies: number;
  available_copies: number;
  is_available: boolean;
  description: string | null;
  location: string | null;
  created_at: string;
  updated_at: string;
}

export interface BookFormData {
  title: string;
  author: string;
  isbn?: string;
  genre?: string;
  year?: number | null;
  publisher?: string;
  total_copies: number;
  available_copies?: number | null;
  description?: string;
  location?: string;
}

export interface BooksListResponse {
  items: Book[];
  total: number;
  page: number;
  per_page: number;
  pages: number;
}

// ─── Manuales ─────────────────────────────────────────────────────────────────

export interface Manual {
  id: number;
  titulo: string;
  codigo_referencia: string | null;
  tipo: string | null;
  categoria: string | null;
  subcategoria: string | null;
  marca: string | null;
  modelo: string | null;
  anio: number | null;
  descripcion: string | null;
  etiquetas: string | null;
  observaciones: string | null;
  nombre_archivo: string;
  tamanio_archivo: number | null;
  mime_type: string | null;
  paginas: number | null;
  activo: boolean;
  created_at: string;
  updated_at: string;
  created_by: number | null;
  creator_name: string | null;
}

export interface ManualFormData {
  titulo: string;
  codigo_referencia?: string;
  tipo?: string;
  categoria?: string;
  subcategoria?: string;
  marca?: string;
  modelo?: string;
  anio?: number | null;
  descripcion?: string;
  etiquetas?: string;
  observaciones?: string;
  activo?: boolean;
}

export interface ManualesListResponse {
  items: Manual[];
  total: number;
  page: number;
  per_page: number;
  pages: number;
}

export interface ManualesFiltros {
  tipos: string[];
  categorias: string[];
  marcas: string[];
  modelos: string[];
  anios: number[];
}

