import { z } from "zod";

/**
 * SAIJ Filter Enums ported from Python saij_api/filters.py
 */

export enum Jurisdiccion {
  NACIONAL = "Nacional",
  FEDERAL = "Federal",
  LOCAL = "Local",
  INTERNACIONAL = "Internacional",
}

export enum TribunalFederal {
  CAMARA_FEDERAL_CASACION_PENAL = "CAMARA FEDERAL DE CASACION PENAL",
  CAMARA_NAC_APELAC_CONTENCIOSO_ADMINISTRATIVO_FEDERAL = "CAMARA NAC. APELAC. EN LO CONTENCIOSO ADMINISTRATIVO FEDERAL",
  CAMARA_NAC_APELAC_CRIMINAL_CORRECCIONAL_FEDERAL = "CAMARA NAC. DE APELAC. EN LO CRIMINAL Y CORRECCIONAL FEDERAL",
  CAMARA_NAC_APELACIONES_CIVIL_COMERCIAL_FEDERAL = "CAMARA NAC. DE APELACIONES EN LO CIVIL COMERCIAL FEDERAL",
  CORTE_SUPREMA_DE_JUSTICIA_DE_LA_NACION = "CORTE SUPREMA DE JUSTICIA DE LA NACION",
  CAMARA_APELACIONES_DEL_TRABAJO = "CAMARA DE APELACIONES DEL TRABAJO",
  CAMARA_APELACIONES_CIVIL_COMERCIAL = "CAMARA DE APELACIONES EN LO CIVIL Y COMERCIAL",
  CORTE_SUPREMA_DE_JUSTICIA = "CORTE SUPREMA DE JUSTICIA",
  SUPERIOR_TRIBUNAL_DE_JUSTICIA = "SUPERIOR TRIBUNAL DE JUSTICIA",
  SUPREMA_CORTE_DE_JUSTICIA = "SUPREMA CORTE DE JUSTICIA",
}

export enum Provincia {
  BUENOS_AIRES = "Buenos Aires",
  CATAMARCA = "Catamarca",
  CABA = "Ciudad Autónoma de Buenos Aires",
  CHACO = "Chaco",
  CHUBUT = "Chubut",
  CORRIENTES = "Corrientes",
  CORDOBA = "Córdoba",
  ENTRE_RIOS = "Entre Ríos",
  FORMOSA = "Formosa",
  JUJUY = "Jujuy",
  LA_PAMPA = "La Pampa",
  LA_RIOJA = "La Rioja",
  MENDOZA = "Mendoza",
  MISIONES = "Misiones",
  NEUQUEN = "Neuquén",
  RIO_NEGRO = "Río Negro",
  SALTA = "Salta",
  SANTA_CRUZ = "Santa Cruz",
  SANTA_FE = "Santa Fe",
  SAN_JUAN = "San Juan",
  SAN_LUIS = "San Luis",
  SANTIAGO_DEL_ESTERO = "Santiago del Estero",
  TIERRA_DEL_FUEGO = "Tierra del Fuego",
  TUCUMAN = "Tucumán",
}

export enum Materia {
  DERECHO_ADMINISTRATIVO = "Derecho administrativo",
  DERECHO_CIVIL = "Derecho civil",
  DERECHO_CONSTITUCIONAL = "Derecho constitucional",
  DERECHO_PENAL = "Derecho penal",
  DERECHO_PROCESAL = "Derecho procesal",
  DERECHO_LABORAL = "Derecho laboral",
  DERECHO_COMERCIAL = "Derecho comercial",
  DERECHO_INTERNACIONAL = "Derecho internacional",
  DERECHO_TRIBUTARIO_ADUANERO = "Derecho tributario y aduanero",
  DERECHO_SEGURIDAD_SOCIAL = "Seguridad social",
  CULTURA_EDUCACION = "Cultura y educación",
  ECONOMIA_FINANZAS = "Economía y finanzas",
  DERECHOS_HUMANOS = "Derechos humanos",
  SALUD_PUBLICA = "Salud pública",
  RELACIONES_FAMILIA = "relaciones de familia",
  DERECHOS_PERSONALES = "derechos personales",
  PERSONA_HUMANA = "persona humana",
  DERECHOS_GARANTIAS_CONSTITUCIONALES = "derechos y garantías constitucionales",
  ESTADO = "Estado",
  PODERES_DEL_ESTADO = "poderes del Estado",
  ETAPAS_DEL_PROCESO = "etapas del proceso",
  JURISDICCION_COMPETENCIA = "jurisdicción y competencia",
  ORGANIZACION_DE_LA_JUSTICIA = "organización de la justicia",
}

export enum TipoDocumentoJurisprudencia {
  FALLO = "Fallo",
  SENTENCIA = "Sentencia",
  SUMARIO = "Sumario",
  CASACION = "CASACION",
  INTERLOCUTORIO = "INTERLOCUTORIO",
  JUICIO_POPULAR = "JUICIO POPULAR",
  PLENARIO = "PLENARIO",
}

export enum TipoNorma {
  LEY = "Ley",
  DECRETO = "Decreto",
  DECISION = "Decisión",
  RESOLUCION = "Resolución",
  DISPOSICION = "Disposición",
  ACORDADA = "Acordada",
  CODIGO = "Código",
  CONSTITUCION = "Constitución",
  TRATADO = "Tratado",
  DECRETO_LEY = "Decreto Ley",
  LEY_CONTRATO_TRABAJO = "Ley de Contrato de Trabajo",
  TEXTO_ORDENADO_LEY = "Texto Ordenado Ley",
}

export enum EstadoVigencia {
  VIGENTE_ALCANCE_GENERAL = "Vigente, de alcance general",
  INDIVIDUAL_MODIFICATORIA_SIN_EFICACIA = "Individual, Solo Modificatoria o Sin Eficacia",
  VETADA = "Vetada",
  DEROGADA = "Derogada",
  NO_VIGENTE_ABROGADA_IMPLICITAMENTE = "No vigente, abrogada implícitamente",
  NO_VIGENTE_LEY_CADUCA = "No vigente, ley caduca",
  REFUNDIDA_LEY_CADUCA = "Refundida, ley caduca",
}

export enum JurisdiccionLegislacion {
  NACIONAL = "Nacional",
  INTERNACIONAL = "Internacional",
  LOCAL = "Local",
}

export enum Organismo {
  AFIP = "AFIP",
  IGJ = "IGJ",
  AABE = "AABE",
  PTN = "PTN",
  MPF = "Ministerio Público Fiscal",
  INADI = "INADI",
  AAIP = "Agencia de Acceso a la Informacion Publica",
}

export enum DoctrinaMateria {
  DERECHO_ADMINISTRATIVO = "Derecho administrativo",
  DERECHO_CIVIL = "Derecho civil",
  DERECHO_COMERCIAL = "Derecho comercial",
  DERECHO_CONSTITUCIONAL = "Derecho constitucional",
  DERECHO_FAMILIA = "Derecho civil/relaciones de familia",
  DERECHO_INTERNACIONAL = "Derecho internacional",
  DERECHO_LABORAL = "Derecho laboral",
  DERECHO_PENAL = "Derecho penal",
  DERECHO_PROCESAL = "Derecho procesal",
  DERECHO_SEGURIDAD_SOCIAL = "Seguridad social",
  DERECHO_TRIBUTARIO_ADUANERO = "Derecho tributario y aduanero",
}

export enum OrganismoDictamen {
  PTN = "PTN",
  MPF = "Ministerio Público Fiscal",
  INADI = "INADI",
  AAIP = "AAIP",
}

export enum DocumentType {
  JURISPRUDENCIA = "jurisprudencia",
  LEGISLACION = "legislacion",
  DOCTRINA = "doctrina",
  DICTAMEN = "dictamen",
  SUMARIO = "sumario",
  NOVEDAD = "novedad",
  UNKNOWN = "unknown",
}

/**
 * Interfaces & Zod Schemas based on Python models
 */

export const DocumentMetadataSchema = z.object({
  id_saij: z.string(),
  uuid: z.string(),
  document_type: z.nativeEnum(DocumentType).default(DocumentType.UNKNOWN),
  tribunal: z.string().optional().nullable(),
  fecha: z.string().optional().nullable(),
  caratula: z.string().optional().nullable(),
  sumario: z.string().optional().nullable(),
  numero_fallo: z.number().optional().nullable(),
  magistrates: z.string().optional().nullable(),
  fuero: z.string().optional().nullable(),
  provincia: z.string().optional().nullable(),
  tipo_fallo: z.string().optional().nullable(),
  pdf_url: z.string().optional().nullable(),
  pdf_uuid: z.string().optional().nullable(),
  pdf_filename: z.string().optional().nullable(),
  extra: z.record(z.any()).default({}),
});

export type DocumentMetadata = z.infer<typeof DocumentMetadataSchema>;

export const DocumentSchema = z.object({
  metadata: DocumentMetadataSchema,
  texto_completo: z.string().optional().nullable(),
});

export type Document = z.infer<typeof DocumentSchema>;

export const SearchResultSchema = z.object({
  uuid: z.string(),
  document_score: z.number().default(0.0),
  document_abstract: z.string().optional().nullable(),
});

export type SearchResult = z.infer<typeof SearchResultSchema>;

export const SearchResponseSchema = z.object({
  total_results: z.number(),
  offset: z.number(),
  page_size: z.number(),
  results: z.array(SearchResultSchema).default([]),
  query: z.string().optional().nullable(),
  expanded_query: z.string().optional().nullable(),
});

export type SearchResponse = z.infer<typeof SearchResponseSchema>;

export const SearchParamsSchema = z.object({
  query: z.string().optional().describe("Búsqueda por texto libre (ej: 'daños y perjuicios')"),
  offset: z.number().optional().default(0).describe("Desplazamiento para paginación"),
  pageSize: z.number().optional().default(20).describe("Cantidad de resultados por página"),
  view: z.enum(["colapsada", "detallada"]).optional().default("colapsada").describe("Nivel de detalle de los resultados"),
});

export type SearchParams = z.infer<typeof SearchParamsSchema>;

export const JurisprudenciaSearchParamsSchema = SearchParamsSchema.extend({
  jurisdiccion: z.nativeEnum(Jurisdiccion).optional().describe("Jurisdicción: Nacional, Federal, Local, Internacional"),
  tribunal: z.string().optional().describe("Nombre del tribunal (ej: 'CORTE SUPREMA DE JUSTICIA DE LA NACION')"),
  materia: z.nativeEnum(Materia).optional().describe("Materia jurídica (ej: 'Derecho civil')"),
  tipoDoc: z.nativeEnum(TipoDocumentoJurisprudencia).optional().describe("Tipo de documento (ej: 'Fallo', 'Sumario')"),
  fechaDesde: z.string().optional().describe("Fecha inicial (YYYY-MM-DD)"),
  fechaHasta: z.string().optional().describe("Fecha final (YYYY-MM-DD)"),
});

export type JurisprudenciaSearchParams = z.infer<typeof JurisprudenciaSearchParamsSchema>;

export const LegislacionSearchParamsSchema = SearchParamsSchema.extend({
  tipoNorma: z.nativeEnum(TipoNorma).optional().describe("Tipo de norma (ej: 'Ley', 'Decreto')"),
  jurisdiccion: z.nativeEnum(JurisdiccionLegislacion).optional().describe("Jurisdicción legislativa"),
  estadoVigencia: z.nativeEnum(EstadoVigencia).optional().describe("Estado de vigencia"),
  organismo: z.nativeEnum(Organismo).optional().describe("Organismo emisor"),
  tema: z.string().optional().describe("Tema o materia legislativa"),
});

export type LegislacionSearchParams = z.infer<typeof LegislacionSearchParamsSchema>;

export const DoctrinaSearchParamsSchema = SearchParamsSchema.extend({
  materia: z.nativeEnum(DoctrinaMateria).optional().describe("Materia de la doctrina"),
  autor: z.string().optional().describe("Nombre del autor"),
  fechaDesde: z.string().optional().describe("Fecha inicial (YYYY-MM-DD)"),
  fechaHasta: z.string().optional().describe("Fecha final (YYYY-MM-DD)"),
});

export type DoctrinaSearchParams = z.infer<typeof DoctrinaSearchParamsSchema>;

export const DictamenesSearchParamsSchema = SearchParamsSchema.extend({
  organismo: z.nativeEnum(OrganismoDictamen).optional().describe("Organismo del dictamen (ej: 'PTN', 'MPF')"),
  tema: z.string().optional().describe("Tema del dictamen"),
});

export type DictamenesSearchParams = z.infer<typeof DictamenesSearchParamsSchema>;
