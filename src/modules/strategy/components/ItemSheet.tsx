import { EditorSheet } from "@/core/ui/EditorSheet";

import type { SectionContent, SectionDef, StrategySection } from "../types";
import { emptyContent, FieldInput } from "./FieldInput";

type Props = {
  visible: boolean;
  onClose: () => void;
  section: SectionDef;
  initial: StrategySection | null;
  onSubmit: (content: SectionContent) => Promise<void> | void;
  submitting: boolean;
};

export function ItemSheet({
  visible,
  onClose,
  section,
  initial,
  onSubmit,
  submitting,
}: Props) {
  const titleKey = section.fields[0].key;

  return (
    <EditorSheet<SectionContent>
      visible={visible}
      onClose={onClose}
      initial={initial}
      defaultValues={(value) => {
        const row = value as StrategySection | null;
        return row ? { ...row.content } : emptyContent(section.fields);
      }}
      validate={(values) => {
        const title = String(values[titleKey] ?? "").trim();
        // The API requires a non-empty first field on every list section.
        return title ? {} : { [titleKey]: `${section.fields[0].label} is required` };
      }}
      title={initial ? `Edit ${section.label}` : (section.addLabel ?? "Add")}
      submitLabel={initial ? "Save Changes" : "Save"}
      submitting={submitting}
      onSubmit={onSubmit}
    >
      {({ values, setValues, errors, setError }) => (
        <>
          {section.fields.map((field) => (
            <FieldInput
              key={field.key}
              field={
                errors[field.key]
                  ? { ...field, label: `${field.label} — ${errors[field.key]}` }
                  : field
              }
              value={values[field.key]}
              onChange={(value) => {
                setValues((prev) => ({ ...prev, [field.key]: value }));
                if (errors[field.key]) setError(field.key, null);
              }}
            />
          ))}
        </>
      )}
    </EditorSheet>
  );
}
