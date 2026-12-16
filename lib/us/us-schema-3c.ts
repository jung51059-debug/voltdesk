import type { FormSchema } from "@/lib/calculations/schemas";

/** US-only schema overlays for Phase 3-C (KR schema defaults unchanged). */
export function applyUs3cSchema(slug: string, schema: FormSchema): FormSchema {
  if (slug === "lux") {
    const fields = schema.fields.map((field) => {
      if (field.id === "length") {
        return {
          ...field,
          unitField: "lengthUnit",
          units: [
            { value: "m", label: "m" },
            { value: "ft", label: "ft" },
          ],
        };
      }
      if (field.id === "width") {
        return {
          ...field,
          unitField: "widthUnit",
          units: [
            { value: "m", label: "m" },
            { value: "ft", label: "ft" },
          ],
        };
      }
      return field;
    });
    return { ...schema, fields };
  }
  if (slug === "soil-resistivity") {
    const fields = schema.fields.map((field) => {
      if (field.id === "spacing") {
        return {
          ...field,
          unitField: "spacingUnit",
          units: [
            { value: "m", label: "m" },
            { value: "ft", label: "ft" },
          ],
        };
      }
      return field;
    });
    return { ...schema, fields };
  }
  return schema;
}