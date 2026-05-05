import { useCallback } from 'react';
import {
  makeStyles,
  tokens,
  Input,
  Select,
  Button,
  Label,
} from '@fluentui/react-components';
import {
  SearchRegular,
  FilterRegular,
  DismissRegular,
} from '@fluentui/react-icons';
import type { ManualesFiltros } from '../../types';
import { useManualesStore } from '../../store/manualesStore';

const useStyles = makeStyles({
  root: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  searchRow: {
    display: 'flex',
    gap: '8px',
    alignItems: 'flex-end',
  },
  searchInput: {
    flex: 1,
  },
  filtersRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
    alignItems: 'flex-end',
  },
  filterGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    minWidth: '140px',
    flex: '1 1 140px',
  },
  label: {
    fontSize: '11px',
    fontWeight: '600',
    color: tokens.colorNeutralForeground3,
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  clearBtn: {
    alignSelf: 'flex-end',
  },
  activeFiltersBar: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    flexWrap: 'wrap',
  },
  activeFilterChip: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    padding: '2px 8px 2px 10px',
    borderRadius: '999px',
    fontSize: '12px',
    fontWeight: '500',
    backgroundColor: tokens.colorBrandBackground2,
    color: tokens.colorBrandForeground1,
    border: `1px solid ${tokens.colorBrandStroke2}`,
  },
});

interface SearchFiltersProps {
  filtros?: ManualesFiltros;
}

export function SearchFilters({ filtros }: SearchFiltersProps) {
  const styles = useStyles();

  const {
    searchQuery, tipoFilter, categoriaFilter, marcaFilter, modeloFilter, anioFilter,
    setSearchQuery, setTipoFilter, setCategoriaFilter, setMarcaFilter,
    setModeloFilter, setAnioFilter, resetFilters,
  } = useManualesStore();

  const hasActiveFilters =
    tipoFilter || categoriaFilter || marcaFilter || modeloFilter || anioFilter !== null;

  const handleSearchChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value),
    [setSearchQuery],
  );

  return (
    <div className={styles.root}>
      {/* Búsqueda */}
      <div className={styles.searchRow}>
        <div className={styles.searchInput}>
          <Input
            placeholder="Buscar por nombre, marca, modelo, palabras clave…"
            value={searchQuery}
            onChange={handleSearchChange}
            contentBefore={<SearchRegular />}
            size="large"
          />
        </div>
      </div>

      {/* Filtros */}
      <div className={styles.filtersRow}>
        <FilterRegular
          style={{
            alignSelf: 'center',
            fontSize: '16px',
            color: tokens.colorNeutralForeground3,
            flexShrink: 0,
          }}
        />

        {filtros?.tipos && filtros.tipos.length > 0 && (
          <div className={styles.filterGroup}>
            <Label className={styles.label}>Tipo</Label>
            <Select
              value={tipoFilter}
              onChange={(_, d) => setTipoFilter(d.value)}
              size="small"
            >
              <option value="">Todos los tipos</option>
              {filtros.tipos.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </Select>
          </div>
        )}

        {filtros?.categorias && filtros.categorias.length > 0 && (
          <div className={styles.filterGroup}>
            <Label className={styles.label}>Categoría</Label>
            <Select
              value={categoriaFilter}
              onChange={(_, d) => setCategoriaFilter(d.value)}
              size="small"
            >
              <option value="">Todas</option>
              {filtros.categorias.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </Select>
          </div>
        )}

        {filtros?.marcas && filtros.marcas.length > 0 && (
          <div className={styles.filterGroup}>
            <Label className={styles.label}>Marca</Label>
            <Select
              value={marcaFilter}
              onChange={(_, d) => setMarcaFilter(d.value)}
              size="small"
            >
              <option value="">Todas</option>
              {filtros.marcas.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </Select>
          </div>
        )}

        {filtros?.modelos && filtros.modelos.length > 0 && (
          <div className={styles.filterGroup}>
            <Label className={styles.label}>Modelo</Label>
            <Select
              value={modeloFilter}
              onChange={(_, d) => setModeloFilter(d.value)}
              size="small"
            >
              <option value="">Todos</option>
              {filtros.modelos.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </Select>
          </div>
        )}

        {filtros?.anios && filtros.anios.length > 0 && (
          <div className={styles.filterGroup}>
            <Label className={styles.label}>Año</Label>
            <Select
              value={anioFilter?.toString() ?? ''}
              onChange={(_, d) =>
                setAnioFilter(d.value ? parseInt(d.value, 10) : null)
              }
              size="small"
            >
              <option value="">Todos</option>
              {filtros.anios.map((a) => (
                <option key={a} value={a.toString()}>{a}</option>
              ))}
            </Select>
          </div>
        )}

        {(hasActiveFilters || searchQuery) && (
          <div className={styles.clearBtn}>
            <Button
              appearance="subtle"
              size="small"
              icon={<DismissRegular />}
              onClick={() => {
                resetFilters();
              }}
            >
              Limpiar
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
