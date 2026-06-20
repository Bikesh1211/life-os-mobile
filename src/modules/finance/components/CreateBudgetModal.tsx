import { zodResolver } from "@hookform/resolvers/zod";
import dayjs from "dayjs";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  ActivityIndicator,
  Text,
  TextInput,
  useColorScheme,
  View,
} from "react-native";
import { z } from "zod";

import { BUDGET_PERIODS, formatLabel } from "@/modules/finance/constants";
import type { FinanceOverview } from "@/modules/finance/api";
import { useCreateBudget } from "@/modules/finance/queries";
import { Button, Sheet } from "@/modules/finance/components/Sheet";
import { Select } from "@/modules/finance/components/Select";

const formSchema = z.object({
  categoryId: z.string().min(1, "Category is required"),
  amount: z
    .string()
    .min(1, "Amount is required")
    .refine((v) => !Number.isNaN(Number(v)) && Number(v) > 0, {
      message: "Amount must be greater than zero",
    }),
  period: z.string().min(1),
  startDate: z.string().min(1),
});

type FormValues = z.infer<typeof formSchema>;

type CreateBudgetModalProps = {
  visible: boolean;
  onClose: () => void;
  categories: FinanceOverview["categories"];
};

export function CreateBudgetModal({
  visible,
  onClose,
  categories,
}: CreateBudgetModalProps) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const [submitError, setSubmitError] = useState<string | null>(null);
  const createBudget = useCreateBudget();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      categoryId: "",
      amount: "",
      period: "monthly",
      startDate: dayjs().startOf("month").toISOString(),
    },
  });

  useEffect(() => {
    if (visible) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSubmitError(null);
      form.reset({
        categoryId: "",
        amount: "",
        period: "monthly",
        startDate: dayjs().startOf("month").toISOString(),
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  const inputBg = isDark ? "rgba(26, 27, 30, 0.8)" : "#f8f9fa";
  const inputBorder = isDark ? "rgba(255,255,255,0.08)" : "#dee2e6";
  const textColor = isDark ? "#C1C2C5" : "#1A1B1E";
  const labelColor = isDark ? "#ffffff" : "#1A1B1E";

  const onSubmit = form.handleSubmit(async (values) => {
    setSubmitError(null);
    try {
      await createBudget.mutateAsync({
        categoryId: values.categoryId,
        amount: values.amount,
        period: values.period,
        startDate: values.startDate,
      });
      onClose();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Could not save");
    }
  });

  const categoryOptions = categories.map((c) => ({
    label: c.name,
    value: c.id,
  }));
  const periodOptions = BUDGET_PERIODS.map((p) => ({
    label: formatLabel(p),
    value: p,
  }));

  return (
    <Sheet
      visible={visible}
      onClose={onClose}
      title="Create Budget"
      footer={
        <>
          <Button label="Cancel" variant="secondary" onPress={onClose} />
          <Button
            label="Create"
            onPress={onSubmit}
            loading={createBudget.isPending}
          />
        </>
      }
    >
      <Controller
        control={form.control}
        name="categoryId"
        render={({ field: { value, onChange }, fieldState }) => (
          <View style={{ gap: 6 }}>
            <Select
              label="Category *"
              value={value || null}
              onChange={onChange}
              options={categoryOptions}
              placeholder="Select category"
              emptyLabel="No categories yet"
            />
            {fieldState.error ? (
              <Text style={{ fontSize: 12, color: "#ef4444" }}>
                {fieldState.error.message}
              </Text>
            ) : null}
          </View>
        )}
      />

      <Controller
        control={form.control}
        name="amount"
        render={({ field: { value, onChange }, fieldState }) => (
          <View style={{ gap: 6 }}>
            <Text style={{ fontSize: 13, fontWeight: "500", color: labelColor }}>
              Budget Amount *
            </Text>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                borderRadius: 12,
                paddingHorizontal: 14,
                backgroundColor: inputBg,
                borderWidth: 1,
                borderColor: fieldState.error ? "#ef4444" : inputBorder,
              }}
            >
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: "600",
                  color: isDark ? "#9ca3af" : "#6b7280",
                  marginRight: 6,
                }}
              >
                ₹
              </Text>
              <TextInput
                value={value}
                onChangeText={onChange}
                keyboardType="decimal-pad"
                placeholder="0"
                placeholderTextColor={isDark ? "#6b7280" : "#9ca3af"}
                style={{
                  flex: 1,
                  paddingVertical: 12,
                  fontSize: 16,
                  color: textColor,
                }}
              />
            </View>
            {fieldState.error ? (
              <Text style={{ fontSize: 12, color: "#ef4444" }}>
                {fieldState.error.message}
              </Text>
            ) : null}
          </View>
        )}
      />

      <Controller
        control={form.control}
        name="period"
        render={({ field: { value, onChange } }) => (
          <Select
            label="Period"
            value={value}
            onChange={onChange}
            options={periodOptions}
            placeholder="Select period"
          />
        )}
      />

      {submitError ? (
        <View
          style={{
            padding: 12,
            borderRadius: 10,
            backgroundColor: isDark
              ? "rgba(239,68,68,0.10)"
              : "rgba(239,68,68,0.06)",
          }}
        >
          <Text style={{ fontSize: 13, color: "#ef4444" }}>{submitError}</Text>
        </View>
      ) : null}

      {createBudget.isPending ? (
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            justifyContent: "center",
          }}
        >
          <ActivityIndicator color="#3b82f6" />
          <Text style={{ fontSize: 13, color: isDark ? "#9ca3af" : "#6b7280" }}>
            Creating budget…
          </Text>
        </View>
      ) : null}
    </Sheet>
  );
}