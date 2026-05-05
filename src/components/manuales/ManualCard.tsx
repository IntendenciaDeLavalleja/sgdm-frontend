import { motion, type Variants } from 'framer-motion';
import {
  makeStyles,
  tokens,
  Card,
  Text,
  Badge,
  Button,
  Tooltip,
} from '@fluentui/react-components';
import {
  DocumentPdfRegular,
  EyeRegular,
  CalendarRegular,
  TagRegular,
  BuildingRegular,
} from '@fluentui/react-icons';
import type { Manual } from '../../types';

const useStyles = makeStyles({
  card: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    cursor: 'pointer',
    transition: 'box-shadow 0.2s ease, transform 0.2s ease',
    ':hover': {
      boxShadow: tokens.shadow16,
    },
  },
  cardInner: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    padding: '20px',
    gap: '12px',
  },
  iconRow: {
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: '8px',
  },
  pdfIcon: {
    width: '44px',
    height: '44px',
    borderRadius: '10px',
    backgroundColor: tokens.colorBrandBackground2,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  badges: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '4px',
    justifyContent: 'flex-end',
  },
  title: {
    fontWeight: '700',
    fontSize: '15px',
    lineHeight: '1.3',
    color: tokens.colorNeutralForeground1,
    display: '-webkit-box',
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
  },
  description: {
    fontSize: '12px',
    color: tokens.colorNeutralForeground3,
    display: '-webkit-box',
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
    lineHeight: '1.5',
  },
  meta: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    marginTop: 'auto',
  },
  metaRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '12px',
    color: tokens.colorNeutralForeground3,
  },
  metaIcon: {
    fontSize: '13px',
    flexShrink: 0,
    color: tokens.colorBrandForeground1,
  },
  footer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: '12px',
    borderTop: `1px solid ${tokens.colorNeutralStroke2}`,
    marginTop: 'auto',
  },
  pages: {
    fontSize: '11px',
    color: tokens.colorNeutralForeground4,
  },
  viewBtn: {
    minWidth: 'unset',
  },
});

interface ManualCardProps {
  manual: Manual;
  onView: (manual: Manual) => void;
}

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.28, ease: [0.16, 1, 0.3, 1] as const },
  },
  hover: {
    y: -3,
    transition: { duration: 0.18, ease: [0.16, 1, 0.3, 1] as const },
  },
};

export function ManualCard({ manual, onView }: ManualCardProps) {
  const styles = useStyles();

  return (
    <motion.div
      variants={cardVariants}
      initial="hidden"
      animate="visible"
      whileHover="hover"
      style={{ height: '100%' }}
    >
      <Card
        className={styles.card}
        onClick={() => onView(manual)}
        appearance="filled-alternative"
      >
        <div className={styles.cardInner}>
          {/* Icon + Badges */}
          <div className={styles.iconRow}>
            <div className={styles.pdfIcon}>
              <DocumentPdfRegular
                style={{ fontSize: '22px', color: tokens.colorBrandForeground1 }}
              />
            </div>
            <div className={styles.badges}>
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
            </div>
          </div>

          {/* Title */}
          <Text className={styles.title}>{manual.titulo}</Text>

          {/* Description */}
          {manual.descripcion && (
            <Text className={styles.description}>{manual.descripcion}</Text>
          )}

          {/* Meta rows */}
          <div className={styles.meta}>
            {manual.marca && (
              <div className={styles.metaRow}>
                <BuildingRegular className={styles.metaIcon} />
                <span>{manual.marca}{manual.modelo ? ` · ${manual.modelo}` : ''}</span>
              </div>
            )}
            {manual.anio && (
              <div className={styles.metaRow}>
                <CalendarRegular className={styles.metaIcon} />
                <span>{manual.anio}</span>
              </div>
            )}
            {manual.codigo_referencia && (
              <div className={styles.metaRow}>
                <TagRegular className={styles.metaIcon} />
                <span style={{ fontFamily: 'monospace' }}>{manual.codigo_referencia}</span>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className={styles.footer}>
            <Text className={styles.pages}>
              {manual.paginas ? `${manual.paginas} páginas` : 'PDF'}
              {manual.tamanio_archivo
                ? ` · ${(manual.tamanio_archivo / 1048576).toFixed(1)} MB`
                : ''}
            </Text>
            <Tooltip content="Ver manual" relationship="label">
              <Button
                className={styles.viewBtn}
                appearance="primary"
                size="small"
                icon={<EyeRegular />}
                onClick={(e) => {
                  e.stopPropagation();
                  onView(manual);
                }}
              >
                Ver
              </Button>
            </Tooltip>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}
