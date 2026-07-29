import { Pressable, Text } from "react-native";

import { ChipSelect } from "@/core/ui/ChipSelect";
import { DateField } from "@/core/ui/DateField";
import { EditorSheet, useEditorTheme } from "@/core/ui/EditorSheet";
import { Field, TextField } from "@/core/ui/Field";

import {
  CATEGORY_LABELS,
  DIFFICULTY_COLORS,
  DIFFICULTY_LABELS,
  PRIORITY_COLORS,
  PRIORITY_LABELS,
  REPEAT_LABELS,
} from "../constants";
import {
  COMMITMENT_CATEGORIES,
  DIFFICULTIES,
  PRIORITIES,
  REPEAT_RULES,
  type Commitment,
  type CommitmentFormValues,
} from "../types";

function defaultValues(initial: unknown): CommitmentFormValues {
  const commitment = initial as Commitment | null;
  if (commitment) {
    return {
      title: commitment.title,
      description: commitment.description ?? "",
      category: commitment.category,
      priority: commitment.priority,
      difficulty: commitment.difficulty,
      dueDate: commitment.dueDate,
      location: commitment.location ?? "",
      repeatRule: commitment.repeatRule,
      evidenceRequired: commitment.evidenceRequired,
    };
  }
  return {
    title: "",
    description: "",
    category: null,
    priority: "medium",
    difficulty: "medium",
    dueDate: null,
    location: "",
    repeatRule: "none",
    evidenceRequired: false,
  };
}

function validate(values: CommitmentFormValues): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!values.title.trim()) errors.title = "Title is required";
  return errors;
}

type Props = {
  visible: boolean;
  onClose: () => void;
  initial: Commitment | null;
  onSubmit: (values: CommitmentFormValues) => Promise<void> | void;
  submitting: boolean;
};

export function CommitmentSheet({
  visible,
  onClose,
  initial,
  onSubmit,
  submitting,
}: Props) {
  return (
    <EditorSheet<CommitmentFormValues>
      visible={visible}
      onClose={onClose}
      initial={initial}
      defaultValues={defaultValues}
      validate={validate}
      title={initial ? "Edit Commitment" : "New Commitment"}
      submitLabel={initial ? "Save Changes" : "Make Commitment"}
      submitting={submitting}
      onSubmit={onSubmit}
    >
      {({ values, setValues, errors, setError }) => (
        <CommitmentFormBody
          values={values}
          setValues={setValues}
          errors={errors}
          setError={setError}
        />
      )}
    </EditorSheet>
  );
}

function CommitmentFormBody({
  values,
  setValues,
  errors,
  setError,
}: {
  values: CommitmentFormValues;
  setValues: (updater: (prev: CommitmentFormValues) => CommitmentFormValues) => void;
  errors: Record<string, string>;
  setError: (field: string, message: string | null) => void;
}) {
  const theme = useEditorTheme();

  return (
    <>
      <Field label="Title" required error={errors.title}>
        <TextField
          accessibilityLabel="Commitment title"
          value={values.title}
          onChangeText={(title) => {
            setValues((v) => ({ ...v, title }));
            if (errors.title) setError("title", null);
          }}
          placeholder="What do you promise to do?"
          error={errors.title}
          inputStyle="title"
          autoFocus
          returnKeyType="next"
        />
      </Field>

      <Field label="Description">
        <TextField
          accessibilityLabel="Description"
          value={values.description}
          onChangeText={(description) => setValues((v) => ({ ...v, description }))}
          placeholder="Optional details"
          multiline
          numberOfLines={3}
        />
      </Field>

      <Field label="Difficulty">
        <ChipSelect
          accessibilityLabelPrefix="Difficulty"
          options={DIFFICULTIES.map((d) => ({
            value: d,
            label: DIFFICULTY_LABELS[d],
            color: DIFFICULTY_COLORS[d],
          }))}
          value={values.difficulty}
          onChange={(difficulty) =>
            setValues((v) => ({ ...v, difficulty: difficulty ?? "medium" }))
          }
        />
      </Field>

      <Field label="Priority">
        <ChipSelect
          accessibilityLabelPrefix="Priority"
          options={PRIORITIES.map((p) => ({
            value: p,
            label: PRIORITY_LABELS[p],
            color: PRIORITY_COLORS[p],
          }))}
          value={values.priority}
          onChange={(priority) =>
            setValues((v) => ({ ...v, priority: priority ?? "medium" }))
          }
        />
      </Field>

      <Field label="Category">
        <ChipSelect
          accessibilityLabelPrefix="Category"
          options={COMMITMENT_CATEGORIES.map((c) => ({
            value: c,
            label: CATEGORY_LABELS[c],
          }))}
          value={values.category}
          onChange={(category) => setValues((v) => ({ ...v, category }))}
          clearable
        />
      </Field>

      <Field label="Due date">
        <DateField
          accessibilityLabel="Due date"
          value={values.dueDate}
          onChange={(dueDate) => setValues((v) => ({ ...v, dueDate }))}
          placeholder="No deadline"
        />
      </Field>

      <Field label="Repeats">
        <ChipSelect
          accessibilityLabelPrefix="Repeat"
          options={REPEAT_RULES.map((r) => ({
            value: r,
            label: REPEAT_LABELS[r],
          }))}
          value={values.repeatRule}
          onChange={(repeatRule) =>
            setValues((v) => ({ ...v, repeatRule: repeatRule ?? "none" }))
          }
        />
      </Field>

      <Field label="Location">
        <TextField
          accessibilityLabel="Location"
          value={values.location}
          onChangeText={(location) => setValues((v) => ({ ...v, location }))}
          placeholder="Where will you do it? (optional)"
          returnKeyType="done"
        />
      </Field>

      <Pressable
        accessibilityRole="switch"
        accessibilityState={{ checked: values.evidenceRequired }}
        accessibilityLabel="Require evidence"
        onPress={() =>
          setValues((v) => ({ ...v, evidenceRequired: !v.evidenceRequired }))
        }
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 10,
          paddingHorizontal: 12,
          paddingVertical: 12,
          borderRadius: 10,
          backgroundColor: theme.cancelBg,
        }}
      >
        <Text style={{ flex: 1, fontSize: 14, fontWeight: "600", color: theme.fg }}>
          Require evidence
        </Text>
        <Text style={{ fontSize: 13, color: theme.muted }}>
          {values.evidenceRequired ? "On" : "Off"}
        </Text>
      </Pressable>
    </>
  );
}
