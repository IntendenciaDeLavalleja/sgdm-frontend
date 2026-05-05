import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  makeStyles,
  tokens,
  Card,
  Text,
  Button,
  MessageBar,
  MessageBarBody,
} from '@fluentui/react-components';
import {
  ArrowLeftRegular,
  ArrowRightRegular,
  DocumentMultipleRegular,
} from '@fluentui/react-icons';
import { manualesApi } from '../api/manuales';
import { useManualesStore } from '../store/manualesStore';
import { ManualCard } from '../components/manuales/ManualCard';
import { SearchFilters } from '../components/manuales/SearchFilters';
import { PDFViewerModal } from '../components/manuales/PDFViewerModal';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import type { Manual } from '../types';

const PER_PAGE = 24;

const useStyles = makeStyles({
  page: {
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
  },
  pageHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: '12px',
  },
  titleBlock: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
  },
  filterCard: {
    padding: '20px',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '16px',
  },
  emptyState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '64px 24px',
    gap: '12px',
    color: tokens.colorNeutralForeground3,
    textAlign: 'center',
  },
  emptyIcon: {
    fontSize: '48px',
    color: tokens.colorNeutralForeground4,
    marginBottom: '4px',
  },
  pagination: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '12px 4px',
    flexWrap: 'wrap',
    gap: '8px',
  },
  skeletonGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '16px',
  },
});

const containerVariants = {
  visible: { transition: { staggerChildren: 0.055 } },
};

export function CatalogPage() {
  const styles = useStyles();

  const {
    searchQuery, tipoFilter, categoriaFilter, marcaFilter,
    modeloFilter, anioFilter, page, setPage,
  } = useManualesStore();

  // Dialog state
  const [viewingManual, setViewingManual] = useState<Manual | null>(null);
  const [pdfOpen, setPdfOpen] = useState(false);

  // Queries
  const { data, isLoading, isError, error } = useQuery({
    queryKey: [
      'manuales',
      { search: searchQuery, tipo: tipoFilter, categoria: categoriaFilter,
        marca: marcaFilter, modelo: modeloFilter, anio: anioFilter, page },
    ],
    queryFn: () =>
      manualesApi.list({
        search: searchQuery || undefined,
        tipo: tipoFilter || undefined,
        categoria: categoriaFilter || undefined,
        marca: marcaFilter || undefined,
        modelo: modeloFilter || undefined,
        anio: anioFilter ?? undefined,
        page,
        per_page: PER_PAGE,
      }),
  });

  const { data: filtrosData } = useQuery({
    queryKey: ['manuales-filtros'],
    queryFn: manualesApi.filtros,
    staleTime: 1000 * 60 * 5,
  });

  const handleView = (manual: Manual) => {
    setViewingManual(manual);
    setPdfOpen(true);
  };
  const errorMessage = isError
    ? (error as any)?.response?.data?.error ?? 'Error al cargar los manuales'
    : null;

  return (
    <motion.div
      className={styles.page}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
    >
      {/* Header */}
      <div className={styles.pageHeader}>
        <div className={styles.titleBlock}>
          <Text weight="bold" size={600}>
            Catálogo de Manuales
          </Text>
          <Text style={{ color: tokens.colorNeutralForeground3, fontSize: '13px' }}>
            {data
              ? `${data.total} manual${data.total !== 1 ? 'es' : ''} encontrado${data.total !== 1 ? 's' : ''}`
              : 'SGDM — Sistema de Gestión de Manuales'}
          </Text>
        </div>
      </div>

      {/* Filtros */}
      <Card className={styles.filterCard}>
        <SearchFilters filtros={filtrosData} />
      </Card>

      {/* Contenido */}
      {isLoading ? (
        <LoadingSpinner label="Cargando manuales..." />
      ) : errorMessage ? (
        <MessageBar intent="error">
          <MessageBarBody>{errorMessage}</MessageBarBody>
        </MessageBar>
      ) : data && data.items.length === 0 ? (
        <div className={styles.emptyState}>
          <DocumentMultipleRegular className={styles.emptyIcon} />
          <Text weight="semibold" size={400}>No se encontraron manuales</Text>
          <Text style={{ color: tokens.colorNeutralForeground4, fontSize: '13px' }}>
            Intenta con otros términos de búsqueda o cambia los filtros.
          </Text>
        </div>
      ) : (
        <motion.div
          className={styles.grid}
          variants={containerVariants}
          initial="visible"
          animate="visible"
        >
          {data?.items.map((manual) => (
            <ManualCard
              key={manual.id}
              manual={manual}
              onView={handleView}
            />
          ))}
        </motion.div>
      )}

      {/* Paginación */}
      {data && data.pages > 1 && (
        <div className={styles.pagination}>
          <Text size={200} style={{ color: tokens.colorNeutralForeground3 }}>
            Página {data.page} de {data.pages}
          </Text>
          <div style={{ display: 'flex', gap: '4px' }}>
            <Button
              icon={<ArrowLeftRegular />}
              appearance="subtle"
              size="small"
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
            >
              Anterior
            </Button>
            <Button
              icon={<ArrowRightRegular />}
              iconPosition="after"
              appearance="subtle"
              size="small"
              disabled={page >= data.pages}
              onClick={() => setPage(page + 1)}
            >
              Siguiente
            </Button>
          </div>
        </div>
      )}

      {/* PDF Viewer */}
      <PDFViewerModal
        manual={viewingManual}
        open={pdfOpen}
        onClose={() => setPdfOpen(false)}
      />
    </motion.div>
  );
}
