import { EditorSheet, type EditorApi } from "@/core/ui/EditorSheet";
import { Field, TextField } from "@/core/ui/Field";

import { CATEGORY_NAMES } from "../constants";
import type { Note, NoteCategory } from "../types";
import { CategorySelect } from "./CategorySelect";

type NoteFormValues = {
  title: string;
  content: string;
  category: NoteCategory;
};

function defaultValues(initial: unknown): NoteFormValues {
  const note = initial as Note | null;
  if (note) {
    return {
      title: note.title,
      content: note.content ?? "",
      category: note.category,
    };
  }
  return {
    title: "",
    content: "",
    category: "personal",
  };
}

function validate(values: NoteFormValues): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!values.title.trim()) errors.title = "Title is required";
  return errors;
}

type NoteSheetProps = {
  visible: boolean;
  onClose: () => void;
  initial: Note | null;
  onSubmit: (values: NoteFormValues) => Promise<void> | void;
  submitting: boolean;
};

export function NoteSheet({
  visible,
  onClose,
  initial,
  onSubmit,
  submitting,
}: NoteSheetProps) {
  const isEditing = initial !== null;
  const renderFields = ({
    values,
    setValues,
    errors,
    setError,
  }: EditorApi<NoteFormValues>) => {
      const placeholderTitle = `${CATEGORY_NAMES[values.category]} idea…`;
      return (
        <>
          <Field label="Category">
            <CategorySelect
              value={values.category}
              onChange={(category: NoteCategory) =>
                setValues((v) => ({ ...v, category }))
              }
            />
          </Field>

          <Field label="Title" required error={errors.title}>
            <TextField
              accessibilityLabel="Note title"
              value={values.title}
              onChangeText={(t) => {
                setValues((v) => ({ ...v, title: t }));
                if (errors.title) setError("title", null);
              }}
              placeholder={placeholderTitle}
              autoFocus
              returnKeyType="next"
              inputStyle="title"
              error={errors.title}
            />
          </Field>

          <Field label="Content">
            <TextField
              accessibilityLabel="Note content"
              value={values.content}
              onChangeText={(t) => setValues((v) => ({ ...v, content: t }))}
              placeholder="Write your note…"
              multiline
              numberOfLines={8}
            />
          </Field>
        </>
      );
    };

  return (
    <EditorSheet
      visible={visible}
      onClose={onClose}
      initial={initial}
      defaultValues={defaultValues}
      validate={validate}
      title={isEditing ? "Edit Note" : "New Note"}
      submitLabel={isEditing ? "Save Changes" : "Create Note"}
      submitting={submitting}
      onSubmit={onSubmit}
    >
      {renderFields}
    </EditorSheet>
  );
}