import { FilterBuilder, PRESET_FILTERS } from "../src/services/filter-builder.js";
import { 
  Jurisdiccion, 
  Materia, 
  TipoDocumentoJurisprudencia, 
  TipoNorma, 
  JurisdiccionLegislacion, 
  EstadoVigencia 
} from "../src/types/saij.js";

describe("FilterBuilder", () => {
  test("jurisprudencia filter generation", () => {
    const filter = FilterBuilder.jurisprudencia({
      jurisdiccion: Jurisdiccion.FEDERAL,
      materia: Materia.DERECHO_PENAL,
      tipoDoc: TipoDocumentoJurisprudencia.FALLO,
    });
    
    expect(filter).toContain("Total");
    expect(filter).toContain("Tipo de Documento/Jurisprudencia/Fallo");
    expect(filter).toContain("Jurisdicción/Federal");
    expect(filter).toContain("Tema/Derecho penal[3,1]");
  });

  test("legislacion filter generation", () => {
    const filter = FilterBuilder.legislacion({
      tipoNorma: TipoNorma.LEY,
      jurisdiccion: JurisdiccionLegislacion.NACIONAL,
      estadoVigencia: EstadoVigencia.VIGENTE_ALCANCE_GENERAL,
    });

    expect(filter).toContain("Total");
    expect(filter).toContain("Tipo de Documento/Legislación/Ley");
    expect(filter).toContain("Jurisdicción/Nacional");
    expect(filter).toContain("Estado de Vigencia/Vigente, de alcance general");
  });

  test("preset filters are consistent", () => {
    expect(PRESET_FILTERS.csjn).toBe("Total|Tipo de Documento/Jurisprudencia|Tribunal/CORTE SUPREMA DE JUSTICIA DE LA NACION");
    expect(PRESET_FILTERS.leyes_nacionales_vigentes).toContain("Jurisdicción/Nacional");
  });

  test("date filters in jurisprudencia", () => {
    const filter = FilterBuilder.jurisprudencia({
      fechaDesde: "2020-01-01",
      fechaHasta: "2023-12-31"
    });
    expect(filter).toContain("Fecha/[2020-01-01,2023-12-31][20,1]");
    // Note: The logic in Python uses a specific range format in the pipe string
  });
});
