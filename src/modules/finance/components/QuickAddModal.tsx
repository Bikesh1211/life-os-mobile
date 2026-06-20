import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import {
  ActivityIndicator,
  Pressable,
  Text,
  TextInput,
  useColorScheme,
  View,
} from "react-native";
import { z } from "zod";

import { PAYMENT_METHODS, formatLabel } from "@/modules/finance/constants";
import { useCreateTransaction } from "@/modules/finance/queries";
import type { FinanceAccount, FinanceOverview } from "@/modules/finance/api";
import { Button, Sheet } from "@/modules/finance/components/Sheet";
import { Select } from "@/modules/finance/components/Select";

const formSchema = z.object({
  amount: z
    .string()
    .min(1, "Amount is required")
    .refine((v) => !Number.isNaN(Number(v)) && Number(v) > 0, {
      message: "Amount must be greater than zero",
    }),
  merchant: z.string().optional(),
  description: z.string().optional(),
  categoryId: z.string().optional(),
  accountId: z.string().optional(),
  paymentMethod: z.string().optional(),
  isRecurring: z.boolean().optional(),
  recurrence: z.string().optional(),
  type: z.enum(["expense", "income", "transfer"]),
});

type FormValues = z.infer<typeof formSchema>;

type QuickAddModalProps = {
  visible: boolean;
  onClose: () => void;
  accounts: FinanceAccount[];
  categories: FinanceOverview["categories"];
};

export function QuickAddModal({
  visible,
  onClose,
  accounts,
  categories,
}: QuickAddModalProps) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const [submitError, setSubmitError] = useState<string | null>(null);
  const createTransaction = useCreateTransaction();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      amount: "",
      merchant: "",
      description: "",
      categoryId: "",
      accountId: "",
      paymentMethod: "",
      isRecurring: false,
      recurrence: "none",
      type: "expense",
    },
  });

  const watchIsRecurring = useWatch({
    control: form.control,
    name: "isRecurring",
  });

  useEffect(() => {
    if (visible) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSubmitError(null);
      form.reset();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  const inputBg = isDark ? "rgba(26, 27, 30, 0.8)" : "#f8f9fa";
  const inputBorder = isDark ? "rgba(255,255,255,0.08)" : "#dee2e6";
  const textColor = isDark ? "#C1C2C5" : "#1A1B1E";
  const labelColor = isDark ? "#ffffff" : "#1A1B1E";

  const onSubmit = form.handleSubmit(async (values) => {
    setSubmitError(null);
    const isRecurring = values.isRecurring === true;
    try {
      await createTransaction.mutateAsync({
        amount: values.amount,
        type: values.type,
        merchant: values.merchant || undefined,
        description: values.description || undefined,
        categoryId: values.categoryId || undefined,
        accountId: values.accountId || undefined,
        paymentMethod: values.paymentMethod || undefined,
        transactionDate: new Date().toISOString(),
        isRecurring,
        recurrence: isRecurring ? values.recurrence ?? "monthly" : "none",
        currency: "NPR",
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
  const accountOptions = accounts.map((a) => ({
    label: a.name,
    value: a.id,
  }));
  const paymentOptions = PAYMENT_METHODS.map((m) => ({
    label: formatLabel(m),
    value: m,
  }));
  const typeOptions = [
    { label: "Expense", value: "expense" },
    { label: "Income", value: "income" },
    { label: "Transfer", value: "transfer" },
  ];

  return (
    <Sheet
      visible={visible}
      onClose={onClose}
      title="Add Transaction"
      footer={
        <>
          <Button label="Cancel" variant="secondary" onPress={onClose} />
          <Button
            label="Save"
            onPress={onSubmit}
            loading={createTransaction.isPending}
          />
        </>
      }
    >
      <Controller
        control={form.control}
        name="type"
        render={({ field: { value, onChange } }) => (
          <View>
            <Text
              style={{
                fontSize: 13,
                fontWeight: "500",
                color: labelColor,
                marginBottom: 6,
              }}
            >
              Type
            </Text>
            <View
              style={{
                flexDirection: "row",
                borderRadius: 12,
                overflow: "hidden",
                borderWidth: 1,
                borderColor: inputBorder,
              }}
            >
              {typeOptions.map((opt) => {
                const selected = value === opt.value;
                return (
                  <Pressable
                    key={opt.value}
                    onPress={() => onChange(opt.value)}
                    style={{
                      flex: 1,
                      paddingVertical: 12,
                      backgroundColor: selected
                        ? isDark
                          ? "rgba(59, 130, 246, 0.18)"
                          : "rgba(59, 130, 246, 0.12)"
                        : inputBg,
                      alignItems: "center",
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 13,
                        fontWeight: "600",
                        color: selected
                          ? isDark
                            ? "#60a5fa"
                            : "#3b82f6"
                          : textColor,
                      }}
                    >
                      {opt.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}
      />

      <Controller
        control={form.control}
        name="amount"
        render={({ field: { value, onChange, onBlur }, fieldState }) => (
          <View style={{ gap: 6 }}>
            <Text style={{ fontSize: 13, fontWeight: "500", color: labelColor }}>
              Amount *
            </Text>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                borderRadius: 12,
                paddingHorizontal: 14,
                backgroundColor: inputBg,
                borderWidth: 1,
                borderColor: fieldState.error
                  ? "#ef4444"
                  : inputBorder,
              }}
            >
              <Text
                style={{
                  fontSize: 18,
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
                onBlur={onBlur}
                placeholder="0.00"
                placeholderTextColor={isDark ? "#6b7280" : "#9ca3af"}
                keyboardType="decimal-pad"
                style={{
                  flex: 1,
                  paddingVertical: 12,
                  fontSize: 18,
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
        name="merchant"
        render={({ field: { value, onChange } }) => (
          <View style={{ gap: 6 }}>
            <Text style={{ fontSize: 13, fontWeight: "500", color: labelColor }}>
              Merchant
            </Text>
            <TextInput
              value={value}
              onChangeText={onChange}
              placeholder="Search or type merchant"
              placeholderTextColor={isDark ? "#6b7280" : "#9ca3af"}
              style={{
                paddingHorizontal: 14,
                paddingVertical: 12,
                borderRadius: 12,
                fontSize: 15,
                color: textColor,
                backgroundColor: inputBg,
                borderWidth: 1,
                borderColor: inputBorder,
              }}
            />
          </View>
        )}
      />

      <View style={{ flexDirection: "row", gap: 12 }}>
        <View style={{ flex: 1 }}>
          <Controller
            control={form.control}
            name="categoryId"
            render={({ field: { value, onChange } }) => (
              <Select
                label="Category"
                value={value ?? null}
                onChange={onChange}
                options={categoryOptions}
                placeholder="Select category"
                emptyLabel="No categories yet"
              />
            )}
          />
        </View>
        <View style={{ flex: 1 }}>
          <Controller
            control={form.control}
            name="accountId"
            render={({ field: { value, onChange } }) => (
              <Select
                label="Account"
                value={value ?? null}
                onChange={onChange}
                options={accountOptions}
                placeholder="Select account"
                emptyLabel="Create an account first"
              />
            )}
          />
        </View>
      </View>

      <Controller
        control={form.control}
        name="paymentMethod"
        render={({ field: { value, onChange } }) => (
          <Select
            label="Payment Method"
            value={value ?? null}
            onChange={onChange}
            options={paymentOptions}
            placeholder="Select method"
          />
        )}
      />

      <Controller
        control={form.control}
        name="description"
        render={({ field: { value, onChange } }) => (
          <View style={{ gap: 6 }}>
            <Text style={{ fontSize: 13, fontWeight: "500", color: labelColor }}>
              Description
            </Text>
            <TextInput
              value={value}
              onChangeText={onChange}
              placeholder="Optional description"
              placeholderTextColor={isDark ? "#6b7280" : "#9ca3af"}
              multiline
              style={{
                paddingHorizontal: 14,
                paddingVertical: 12,
                borderRadius: 12,
                fontSize: 15,
                color: textColor,
                backgroundColor: inputBg,
                borderWidth: 1,
                borderColor: inputBorder,
                minHeight: 60,
                textAlignVertical: "top",
              }}
            />
          </View>
        )}
      />

      <Controller
        control={form.control}
        name="isRecurring"
        render={({ field: { value, onChange } }) => (
          <Pressable
            onPress={() => onChange(!value)}
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              paddingVertical: 8,
            }}
          >
            <Text style={{ fontSize: 14, color: labelColor }}>
              Recurring transaction
            </Text>
            <View
              style={{
                width: 44,
                height: 26,
                borderRadius: 13,
                backgroundColor: value
                  ? isDark
                    ? "#3b82f6"
                    : "#3b82f6"
                  : isDark
                    ? "rgba(255,255,255,0.1)"
                    : "rgba(0,0,0,0.1)",
                padding: 2,
                justifyContent: "center",
                alignItems: value ? "flex-end" : "flex-start",
              }}
            >
              <View
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: 11,
                  backgroundColor: "#ffffff",
                }}
              />
            </View>
          </Pressable>
        )}
      />

      <Controller
        control={form.control}
        name="recurrence"
        render={({ field: { value, onChange } }) => {
          if (!watchIsRecurring) return <></>;
          return (
            <Select
              label="Repeat"
              value={value ?? null}
              onChange={onChange}
              options={[
                { label: "Daily", value: "daily" },
                { label: "Weekly", value: "weekly" },
                { label: "Monthly", value: "monthly" },
                { label: "Yearly", value: "yearly" },
              ]}
              placeholder="How often?"
            />
          );
        }}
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

      {createTransaction.isPending ? (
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
            Saving transaction…
          </Text>
        </View>
      ) : null}
    </Sheet>
  );
}