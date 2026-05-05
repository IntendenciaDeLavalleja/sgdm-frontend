import { create } from 'zustand';

interface ManualesFilterState {
  searchQuery: string;
  tipoFilter: string;
  categoriaFilter: string;
  marcaFilter: string;
  modeloFilter: string;
  anioFilter: number | null;
  page: number;

  setSearchQuery: (q: string) => void;
  setTipoFilter: (v: string) => void;
  setCategoriaFilter: (v: string) => void;
  setMarcaFilter: (v: string) => void;
  setModeloFilter: (v: string) => void;
  setAnioFilter: (v: number | null) => void;
  setPage: (p: number) => void;
  resetFilters: () => void;
}

export const useManualesStore = create<ManualesFilterState>((set) => ({
  searchQuery: '',
  tipoFilter: '',
  categoriaFilter: '',
  marcaFilter: '',
  modeloFilter: '',
  anioFilter: null,
  page: 1,

  setSearchQuery: (q) => set({ searchQuery: q, page: 1 }),
  setTipoFilter: (v) => set({ tipoFilter: v, page: 1 }),
  setCategoriaFilter: (v) => set({ categoriaFilter: v, page: 1 }),
  setMarcaFilter: (v) => set({ marcaFilter: v, page: 1 }),
  setModeloFilter: (v) => set({ modeloFilter: v, page: 1 }),
  setAnioFilter: (v) => set({ anioFilter: v, page: 1 }),
  setPage: (p) => set({ page: p }),
  resetFilters: () =>
    set({
      searchQuery: '',
      tipoFilter: '',
      categoriaFilter: '',
      marcaFilter: '',
      modeloFilter: '',
      anioFilter: null,
      page: 1,
    }),
}));
