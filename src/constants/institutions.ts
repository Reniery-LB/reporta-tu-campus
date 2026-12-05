import type { InstitutionOption } from '../types';

/**
 * Opciones neutrales iniciales para búsqueda/selección de institución educativa.
 * En la Etapa 4 se podrán complementar o reemplazar con el catálogo servido por el backend.
 */
export const DEFAULT_INSTITUTION_OPTIONS: InstitutionOption[] = [
  {
    id: 'inst-campus-central',
    name: 'Campus Central',
    shortName: 'Campus Central',
    level: 'Universidad / Facultad',
  },
  {
    id: 'inst-campus-norte',
    name: 'Campus Norte',
    shortName: 'Campus Norte',
    level: 'Universidad / Facultad',
  },
  {
    id: 'inst-campus-sur',
    name: 'Campus Sur',
    shortName: 'Campus Sur',
    level: 'Universidad / Facultad',
  },
  {
    id: 'inst-preparatoria-general',
    name: 'Preparatoria / Bachillerato',
    shortName: 'Preparatoria',
    level: 'Educación media superior',
  },
  {
    id: 'inst-instituto-tecnologico',
    name: 'Instituto Tecnológico',
    shortName: 'Tecnológico',
    level: 'Educación superior',
  },
  {
    id: 'inst-colegio-secundaria',
    name: 'Colegio / Secundaria',
    shortName: 'Colegio',
    level: 'Educación básica / media',
  },
];

export function buildCustomInstitution(rawName: string): InstitutionOption {
  const cleanName = rawName.trim();
  const slug = cleanName
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  return {
    id: slug ? `custom-${slug}` : 'custom-institution',
    name: cleanName,
    shortName: cleanName,
    level: 'Institución personalizada',
  };
}
