import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, type Variants } from 'framer-motion';
import {
  makeStyles,
  tokens,
  Text,
  Button,
  Badge,
  Spinner,
  MessageBar,
  MessageBarBody,
  Tooltip,
} from '@fluentui/react-components';
import {
  DismissRegular,
  ArrowDownloadRegular,
  OpenRegular,
  DocumentPdfRegular,
  CalendarRegular,
  BuildingRegular,
  TagRegular,
} from '@fluentui/react-icons';
import { manualesApi } from '../../api/manuales';
import type { Manual } from '../../types';

const useStyles = makeStyles({
  overlay: {
    position: 'fixed',
    inset: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    zIndex: 1000,
    display: 'flex',
    alignItems: 'stretch',
    justifyContent: 'center',
  },
  panel: {
    display: 'flex',
    flexDirection: 'column',
    width: '100%',
    maxWidth: '1100px',
    margin: '16px',
    borderRadius: '16px',
    backgroundColor: tokens.colorNeutralBackground1,
    overflow: 'hidden',
    boxShadow: tokens.shadow64,
  },
  header: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '16px',
    padding: '20px 24px',
    borderBottom: `1px solid ${tokens.colorNeutralStroke2}`,
    flexShrink: 0,
  },
  headerIcon: {
    width: '40px',
    height: '40px',
    borderRadius: '10px',
    backgroundColor: tokens.colorBrandBackground2,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  headerInfo: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    fontWeight: '700',
    fontSize: '16px',
    color: tokens.colorNeutralForeground1,
    marginBottom: '6px',
    lineHeight: '1.3',
  },
  metaRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
    alignItems: 'center',
  },
  metaText: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    fontSize: '12px',
    color: tokens.colorNeutralForeground3,
  },
  headerActions: {
    display: 'flex',
    gap: '6px',
    flexShrink: 0,
    alignItems: 'flex-start',
  },
  viewerArea: {
    flex: 1,
    position: 'relative',
    backgroundColor: tokens.colorNeutralBackground3,
    overflow: 'hidden',
  },
  iframe: {
    width: '100%',
    height: '100%',
    border: 'none',
    display: 'block',
  },
  loadingOverlay: {
    position: 'absolute',
    inset: 0,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '16px',
    backgroundColor: tokens.colorNeutralBackground3,
  },
  errorOverlay: {
    position: 'absolute',
    inset: 0,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '16px',
    padding: '32px',
  },
  description: {
    fontSize: '13px',
    color: tokens.colorNeutralForeground3,
    marginTop: '2px',
    lineHeight: '1.5',
  },
});

interface PDFViewerModalProps {
  manual: Manual | null;
  open: boolean;
  onClose: () => void;
}

const overlayVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.2 } },
  exit: { opacity: 0, transition: { duration: 0.18 } },
};

const panelVariants: Variants = {
  hidden: { opacity: 0, scale: 0.96, y: 12 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: 0.25, ease: [0.16, 1, 0.3, 1] as const },
  },
  exit: { opacity: 0, scale: 0.97, y: 8, transition: { duration: 0.18 } },
};

export function PDFViewerModal({ manual, open, onClose }: PDFViewerModalProps) {
  const styles = useStyles();
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const prevBlobUrl = useRef<string | null>(null);

  // Fetch PDF blob when modal opens for a manual
  useEffect(() => {
    if (!open || !manual) {
      return;
    }
    setLoading(true);
    setError(null);
    setBlobUrl(null);

    manualesApi
      .getFileBlobUrl(manual.id)
      .then((url) => {
        setBlobUrl(url);
        prevBlobUrl.current = url;
      })
      .catch(() => {
        setError('No se pudo cargar el PDF. Intenta de nuevo más tarde.');
      })
      .finally(() => setLoading(false));
  }, [manual?.id, open]);

  // Revoke blob URL when modal closes or manual changes
  useEffect(() => {
    return () => {
      if (prevBlobUrl.current) {
        URL.revokeObjectURL(prevBlobUrl.current);
        prevBlobUrl.current = null;
      }
    };
  }, [manual?.id]);

  const handleOpenInTab = () => {
    if (blobUrl) window.open(blobUrl, '_blank', 'noopener,noreferrer');
  };

  const handleDownload = () => {
    if (!blobUrl || !manual) return;
    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = manual.nombre_archivo;
    a.click();
  };

  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <AnimatePresence>
      {open && manual && (
        <motion.div
          key="overlay"
          className={styles.overlay}
          variants={overlayVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          onClick={handleOverlayClick}
        >
          <motion.div
            key="panel"
            className={styles.panel}
            variants={panelVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            {/* Header */}
            <div className={styles.header}>
              <div className={styles.headerIcon}>
                <DocumentPdfRegular
                  style={{ fontSize: '20px', color: tokens.colorBrandForeground1 }}
                />
              </div>

              <div className={styles.headerInfo}>
                <Text className={styles.title}>{manual.titulo}</Text>
                <div className={styles.metaRow}>
                  {manual.tipo && (
                    <Badge appearance="tint" color="brand" size="small">
                      {manual.tipo}
                    </Badge>
                  )}
                  {manual.categoria && (
                    <Badge appearance="tint" color="informative" size="small">
                      {manual.categoria}
                    </Badge>
                  )}
                  {manual.marca && (
                    <span className={styles.metaText}>
                      <BuildingRegular style={{ fontSize: '13px' }} />
                      {manual.marca}
                      {manual.modelo ? ` · ${manual.modelo}` : ''}
                    </span>
                  )}
                  {manual.anio && (
                    <span className={styles.metaText}>
                      <CalendarRegular style={{ fontSize: '13px' }} />
                      {manual.anio}
                    </span>
                  )}
                  {manual.paginas && (
                    <span className={styles.metaText}>
                      {manual.paginas} páginas
                    </span>
                  )}
                  {manual.codigo_referencia && (
                    <span className={styles.metaText}>
                      <TagRegular style={{ fontSize: '13px' }} />
                      <span style={{ fontFamily: 'monospace' }}>{manual.codigo_referencia}</span>
                    </span>
                  )}
                </div>
                {manual.descripcion && (
                  <Text className={styles.description}>{manual.descripcion}</Text>
                )}
              </div>

              <div className={styles.headerActions}>
                {blobUrl && (
                  <>
                    <Tooltip content="Abrir en nueva pestaña" relationship="label">
                      <Button
                        appearance="subtle"
                        size="small"
                        icon={<OpenRegular />}
                        onClick={handleOpenInTab}
                      />
                    </Tooltip>
                    <Tooltip content="Descargar PDF" relationship="label">
                      <Button
                        appearance="subtle"
                        size="small"
                        icon={<ArrowDownloadRegular />}
                        onClick={handleDownload}
                      />
                    </Tooltip>
                  </>
                )}
                <Tooltip content="Cerrar" relationship="label">
                  <Button
                    appearance="subtle"
                    size="small"
                    icon={<DismissRegular />}
                    onClick={onClose}
                  />
                </Tooltip>
              </div>
            </div>

            {/* Viewer area */}
            <div className={styles.viewerArea}>
              {loading && (
                <div className={styles.loadingOverlay}>
                  <Spinner size="large" label="Cargando PDF…" />
                </div>
              )}

              {error && !loading && (
                <div className={styles.errorOverlay}>
                  <MessageBar intent="error">
                    <MessageBarBody>{error}</MessageBarBody>
                  </MessageBar>
                  <Button
                    appearance="secondary"
                    onClick={() => {
                      setError(null);
                      setLoading(true);
                      manualesApi
                        .getFileBlobUrl(manual.id)
                        .then((url) => {
                          setBlobUrl(url);
                          prevBlobUrl.current = url;
                        })
                        .catch(() =>
                          setError('No se pudo cargar el PDF. Intenta de nuevo más tarde.'),
                        )
                        .finally(() => setLoading(false));
                    }}
                  >
                    Reintentar
                  </Button>
                </div>
              )}

              {blobUrl && !loading && !error && (
                <motion.iframe
                  key={blobUrl}
                  src={blobUrl}
                  className={styles.iframe}
                  title={manual.titulo}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1, transition: { duration: 0.3 } }}
                />
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
