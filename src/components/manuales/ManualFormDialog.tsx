import { useEffect, useRef, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Dialog,
  DialogSurface,
  DialogTitle,
  DialogBody,
  DialogActions,
  DialogContent,
  Button,
  Field,
  Input,
  Textarea,
  Select,
  Checkbox,
  makeStyles,
  tokens,
  Text,
} from '@fluentui/react-components';
import {
  DocumentPdfRegular,
  ArrowUploadRegular,
} from '@fluentui/react-icons';
import type { Manual } from '../../types';

const TIPOS = ['Manual', 'Instructivo', 'Procedimiento', 'Catálogo', 'Ficha técnica', 'Guía rápida', 'Otro'];

const metadataSchema = z.object({
  titulo: z.string().min(1, 'El título es obligatorio').max(300),
  codigo_referencia: z.string().max(100).optional().or(z.literal('')),
  tipo: z.string().optional().or(z.literal('')),
  categoria: z.string().max(200).optional().or(z.literal('')),
  subcategoria: z.string().max(200).optional().or(z.literal('')),
  marca: z.string().max(200).optional().or(z.literal('')),
  modelo: z.string().max(200).optional().or(z.literal('')),
  anio: z
    .number()
    .int()
    .min(1900)
    .max(2100)
    .optional()
    .nullable()
    .catch(null),
  descripcion: z.string().optional().or(z.literal('')),
  etiquetas: z.string().max(500).optional().or(z.literal('')),
  observaciones: z.string().optional().or(z.literal('')),
  activo: z.boolean().optional(),
});

type FormValues = z.infer<typeof metadataSchema>;

const useStyles = makeStyles({
  grid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '14px',
    marginBottom: '4px',
  },
  fullWidth: {
    gridColumn: '1 / -1',
  },
  dialogContent: {
    overflowY: 'auto',
    maxHeight: '68vh',
    paddingRight: '4px',
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  sectionLabel: {
    fontSize: '11px',
    fontWeight: '700',
    color: tokens.colorNeutralForeground3,
    textTransform: 'uppercase',
    letterSpacing: '0.07em',
    marginBottom: '8px',
    marginTop: '4px',
  },
  dropZone: {
    border: `2px dashed ${tokens.colorNeutralStroke2}`,
    borderRadius: '10px',
    padding: '20px',
    textAlign: 'center',
    cursor: 'pointer',
    transition: 'border-color 0.15s ease, background-color 0.15s ease',
    ':hover': {
      border: `2px dashed ${tokens.colorBrandStroke1}`,
      backgroundColor: tokens.colorBrandBackground2,
    },
  },
  dropZoneActive: {
    border: `2px dashed ${tokens.colorBrandStroke1}`,
    backgroundColor: tokens.colorBrandBackground2,
  },
  fileInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '10px 14px',
    borderRadius: '8px',
    backgroundColor: tokens.colorNeutralBackground3,
    border: `1px solid ${tokens.colorNeutralStroke2}`,
  },
  fileIcon: {
    fontSize: '24px',
    color: tokens.colorBrandForeground1,
    flexShrink: 0,
  },
  fileName: {
    fontSize: '13px',
    fontWeight: '600',
    color: tokens.colorNeutralForeground1,
  },
  fileMeta: {
    fontSize: '11px',
    color: tokens.colorNeutralForeground3,
  },
});

interface ManualFormDialogProps {
  open: boolean;
  manual?: Manual | null;
  onClose: () => void;
  onSubmit: (formData: FormData) => Promise<void>;
  isLoading?: boolean;
}

export function ManualFormDialog({
  open,
  manual,
  onClose,
  onSubmit,
  isLoading = false,
}: ManualFormDialogProps) {
  const styles = useStyles();
  const isEditing = !!manual;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(metadataSchema),
    defaultValues: {
      titulo: '',
      codigo_referencia: '',
      tipo: '',
      categoria: '',
      subcategoria: '',
      marca: '',
      modelo: '',
      anio: null,
      descripcion: '',
      etiquetas: '',
      observaciones: '',
      activo: true,
    },
  });

  // Reset form when manual changes
  useEffect(() => {
    if (open) {
      reset(
        manual
          ? {
              titulo: manual.titulo,
              codigo_referencia: manual.codigo_referencia ?? '',
              tipo: manual.tipo ?? '',
              categoria: manual.categoria ?? '',
              subcategoria: manual.subcategoria ?? '',
              marca: manual.marca ?? '',
              modelo: manual.modelo ?? '',
              anio: manual.anio ?? null,
              descripcion: manual.descripcion ?? '',
              etiquetas: manual.etiquetas ?? '',
              observaciones: manual.observaciones ?? '',
              activo: manual.activo,
            }
          : {
              titulo: '', codigo_referencia: '', tipo: '', categoria: '',
              subcategoria: '', marca: '', modelo: '', anio: null,
              descripcion: '', etiquetas: '', observaciones: '', activo: true,
            },
      );
      setSelectedFile(null);
      setFileError(null);
    }
  }, [open, manual, reset]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== 'application/pdf') {
      setFileError('Solo se aceptan archivos PDF.');
      return;
    }
    setFileError(null);
    setSelectedFile(file);
  };

  const onValid = async (values: FormValues) => {
    if (!isEditing && !selectedFile) {
      setFileError('Debe seleccionar un archivo PDF.');
      return;
    }

    const fd = new FormData();
    Object.entries(values).forEach(([k, v]) => {
      if (v !== null && v !== undefined && v !== '') {
        fd.append(k, String(v));
      }
    });
    if (values.activo !== undefined) {
      fd.set('activo', values.activo ? 'true' : 'false');
    }
    if (selectedFile) {
      fd.append('archivo', selectedFile);
    }

    await onSubmit(fd);
  };

  return (
    <Dialog open={open} onOpenChange={(_, s) => !s.open && onClose()}>
      <DialogSurface style={{ maxWidth: '680px', width: '100%' }}>
        <form onSubmit={handleSubmit(onValid)} noValidate>
          <DialogBody>
            <DialogTitle>
              {isEditing ? `Editar: ${manual!.titulo}` : 'Nuevo Manual'}
            </DialogTitle>

            <DialogContent className={styles.dialogContent}>
              {/* PDF File */}
              <div>
                <Text className={styles.sectionLabel}>
                  {isEditing ? 'Reemplazar PDF (opcional)' : 'Archivo PDF *'}
                </Text>

                {selectedFile ? (
                  <div className={styles.fileInfo}>
                    <DocumentPdfRegular className={styles.fileIcon} />
                    <div>
                      <Text className={styles.fileName}>{selectedFile.name}</Text>
                      <Text className={styles.fileMeta}>
                        {(selectedFile.size / 1048576).toFixed(1)} MB
                      </Text>
                    </div>
                    <Button
                      appearance="subtle"
                      size="small"
                      onClick={() => {
                        setSelectedFile(null);
                        if (fileInputRef.current) fileInputRef.current.value = '';
                      }}
                      style={{ marginLeft: 'auto' }}
                    >
                      Cambiar
                    </Button>
                  </div>
                ) : isEditing && manual?.nombre_archivo ? (
                  <div className={styles.fileInfo}>
                    <DocumentPdfRegular className={styles.fileIcon} />
                    <div>
                      <Text className={styles.fileName}>{manual.nombre_archivo}</Text>
                      <Text className={styles.fileMeta}>PDF actual — selecciona uno nuevo para reemplazarlo</Text>
                    </div>
                    <Button
                      appearance="subtle"
                      size="small"
                      icon={<ArrowUploadRegular />}
                      onClick={() => fileInputRef.current?.click()}
                      style={{ marginLeft: 'auto' }}
                    >
                      Reemplazar
                    </Button>
                  </div>
                ) : (
                  <div
                    className={styles.dropZone}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <ArrowUploadRegular
                      style={{ fontSize: '28px', color: tokens.colorBrandForeground1, marginBottom: '8px' }}
                    />
                    <Text size={200} style={{ display: 'block', color: tokens.colorNeutralForeground2 }}>
                      Haz clic para seleccionar un PDF
                    </Text>
                    <Text size={100} style={{ color: tokens.colorNeutralForeground4 }}>
                      Máximo 50 MB
                    </Text>
                  </div>
                )}

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,application/pdf"
                  style={{ display: 'none' }}
                  onChange={handleFileChange}
                />
                {fileError && (
                  <Text size={100} style={{ color: tokens.colorStatusDangerForeground1, marginTop: '4px' }}>
                    {fileError}
                  </Text>
                )}
              </div>

              {/* Metadata grid */}
              <div>
                <Text className={styles.sectionLabel}>Identificación</Text>
                <div className={styles.grid}>
                  <div className={styles.fullWidth}>
                    <Controller
                      name="titulo"
                      control={control}
                      render={({ field }) => (
                        <Field
                          label="Título *"
                          validationState={errors.titulo ? 'error' : undefined}
                          validationMessage={errors.titulo?.message}
                        >
                          <Input {...field} placeholder="Nombre del manual" />
                        </Field>
                      )}
                    />
                  </div>
                  <Controller
                    name="codigo_referencia"
                    control={control}
                    render={({ field }) => (
                      <Field label="Código / Referencia">
                        <Input {...field} value={field.value ?? ''} placeholder="Ej: MAN-001" />
                      </Field>
                    )}
                  />
                  <Controller
                    name="tipo"
                    control={control}
                    render={({ field }) => (
                      <Field label="Tipo">
                        <Select {...field} value={field.value ?? ''}>
                          <option value="">— Seleccionar —</option>
                          {TIPOS.map((t) => (
                            <option key={t} value={t}>{t}</option>
                          ))}
                        </Select>
                      </Field>
                    )}
                  />
                </div>
              </div>

              <div>
                <Text className={styles.sectionLabel}>Clasificación</Text>
                <div className={styles.grid}>
                  <Controller
                    name="categoria"
                    control={control}
                    render={({ field }) => (
                      <Field label="Categoría">
                        <Input {...field} value={field.value ?? ''} placeholder="Ej: Maquinaria industrial" />
                      </Field>
                    )}
                  />
                  <Controller
                    name="subcategoria"
                    control={control}
                    render={({ field }) => (
                      <Field label="Subcategoría">
                        <Input {...field} value={field.value ?? ''} placeholder="Ej: Bombas hidráulicas" />
                      </Field>
                    )}
                  />
                  <Controller
                    name="marca"
                    control={control}
                    render={({ field }) => (
                      <Field label="Marca">
                        <Input {...field} value={field.value ?? ''} />
                      </Field>
                    )}
                  />
                  <Controller
                    name="modelo"
                    control={control}
                    render={({ field }) => (
                      <Field label="Modelo">
                        <Input {...field} value={field.value ?? ''} />
                      </Field>
                    )}
                  />
                  <Controller
                    name="anio"
                    control={control}
                    render={({ field }) => (
                      <Field
                        label="Año"
                        validationState={errors.anio ? 'error' : undefined}
                        validationMessage={errors.anio?.message}
                      >
                        <Input
                          type="number"
                          value={field.value?.toString() ?? ''}
                          onChange={(e) =>
                            field.onChange(e.target.value ? parseInt(e.target.value, 10) : null)
                          }
                          placeholder="Ej: 2023"
                        />
                      </Field>
                    )}
                  />
                </div>
              </div>

              <div>
                <Text className={styles.sectionLabel}>Descripción y palabras clave</Text>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <Controller
                    name="descripcion"
                    control={control}
                    render={({ field }) => (
                      <Field label="Descripción">
                        <Textarea
                          {...field}
                          value={field.value ?? ''}
                          rows={3}
                          resize="vertical"
                          placeholder="Breve descripción del contenido del manual"
                        />
                      </Field>
                    )}
                  />
                  <Controller
                    name="etiquetas"
                    control={control}
                    render={({ field }) => (
                      <Field label="Etiquetas (separadas por coma)">
                        <Input
                          {...field}
                          value={field.value ?? ''}
                          placeholder="Ej: bomba, hidráulica, mantenimiento"
                        />
                      </Field>
                    )}
                  />
                </div>
              </div>

              {/* Estado */}
              <Controller
                name="activo"
                control={control}
                render={({ field }) => (
                  <Checkbox
                    label="Publicado — visible para los usuarios"
                    checked={field.value ?? true}
                    onChange={(_, d) => field.onChange(d.checked)}
                  />
                )}
              />
            </DialogContent>

            <DialogActions>
              <Button appearance="secondary" onClick={onClose} disabled={isLoading}>
                Cancelar
              </Button>
              <Button appearance="primary" type="submit" disabled={isLoading}>
                {isLoading ? 'Guardando…' : isEditing ? 'Guardar cambios' : 'Crear Manual'}
              </Button>
            </DialogActions>
          </DialogBody>
        </form>
      </DialogSurface>
    </Dialog>
  );
}
