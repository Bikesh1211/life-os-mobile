import DateTimePicker, {
  type DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { zodResolver } from "@hookform/resolvers/zod";
import dayjs from "dayjs";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  Text,
  TextInput,
  useColorScheme,
  View,
} from "react-native";
import { z } from "zod";

import { PAYMENT_METHODS, formatLabel } from "@/modules/finance/constants";
import type { FinanceAccount, FinanceOverview, FinanceTransaction } from "@/modules/finance/api";
import { useDeleteTransaction, useUpdateTransaction } from "@/modules/finance/queries";
import { Button, Sheet } from "@/modules/finance/components/Sheet";
import { Select } from "@/modules/finance/components/Select";

const formSchema = z.object({
  amount: z.string().min(1, "Amount is required"),
  merchant: z.string().optional(),
  description: z.string().optional(),
  categoryId: z.string().optional(),
  accountId: z.string().optional(),
  paymentMethod: z.string().optional(),
  type: z.enum(["expense", "income", "transfer"]),
  transactionDate: z.string().min(1),
  isRecurring: z.boolean().optional(),
});

type FormValues = z.infer<typeof formSchema>;

type EditTransactionModalProps = {
  transaction: FinanceTransaction | null;
  visible: boolean;
  onClose: () => void;
  accounts: FinanceAccount[];
  categories: FinanceOverview["categories"];
};

export function EditTransactionModal({
  transaction,
  visible,
  onClose,
  accounts,
  categories,
}: EditTransactionModalProps) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);

  const updateTransaction = useUpdateTransaction();
  const deleteTransaction = useDeleteTransaction();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      amount: "",
      merchant: "",
      description: "",
      categoryId: "",
      accountId: "",
      paymentMethod: "",
      type: "expense",
      transactionDate: dayjs().format("YYYY-MM-DD"),
      isRecurring: false,
    },
  });

  useEffect(() => {
    if (transaction && visible) {
      form.reset({
        amount: String(transaction.amount),
        merchant: transaction.merchant ?? "",
        description: transaction.description ?? "",
        categoryId: transaction.categoryId ?? "",
        accountId: transaction.accountId ?? "",
        paymentMethod: transaction.paymentMethod ?? "",
        type: transaction.type,
        transactionDate: dayjs(transaction.transactionDate).format("YYYY-MM-DD"),
        isRecurring: transaction.isRecurring,
      });
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSubmitError(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transaction, visible]);

  const inputBg = isDark ? "rgba(26, 27, 30, 0.8)" : "#f8f9fa";
  const inputBorder = isDark ? "rgba(255,255,255,0.08)" : "#dee2e6";
  const textColor = isDark ? "#C1C2C5" : "#1A1B1E";
  const labelColor = isDark ? "#ffffff" : "#1A1B1E";

  const onSubmit = form.handleSubmit(async (values) => {
    if (!transaction) return;
    setSubmitError(null);
    try {
      await updateTransaction.mutateAsync({
        id: transaction.id,
        data: {
          amount: values.amount,
          type: values.type,
          merchant: values.merchant || undefined,
          description: values.description || undefined,
          categoryId: values.categoryId || undefined,
          accountId: values.accountId || undefined,
          paymentMethod: values.paymentMethod || undefined,
          transactionDate: dayjs(values.transactionDate).toISOString(),
          isRecurring: values.isRecurring,
        },
      });
      onClose();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Could not save");
    }
  });

  const onDelete = async () => {
    if (!transaction) return;
    setSubmitError(null);
    try {
      await deleteTransaction.mutateAsync(transaction.id);
      onClose();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Could not delete");
    }
  };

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

  return (
    <Sheet
      visible={visible}
      onClose={onClose}
      title="Edit Transaction"
      footer={
        <>
          <Button
            label="Delete"
            variant="danger"
            onPress={onDelete}
            loading={deleteTransaction.isPending}
          />
          <Button
            label="Cancel"
            variant="secondary"
            onPress={onClose}
          />
          <Button
            label="Save"
            onPress={onSubmit}
            loading={updateTransaction.isPending}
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
              {[
                { label: "Expense", value: "expense" },
                { label: "Income", value: "income" },
                { label: "Transfer", value: "transfer" },
              ].map((opt) => {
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
        render={({ field: { value, onChange } }) => (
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
                borderColor: inputBorder,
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
                keyboardType="decimal-pad"
                style={{
                  flex: 1,
                  paddingVertical: 12,
                  fontSize: 18,
                  color: textColor,
                }}
              />
            </View>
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
              placeholder="Merchant name"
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

      <Controller
        control={form.control}
        name="transactionDate"
        render={({ field: { value, onChange } }) => (
          <View style={{ gap: 6 }}>
            <Text style={{ fontSize: 13, fontWeight: "500", color: labelColor }}>
              Date
            </Text>
            <Pressable
              onPress={() => setPickerOpen(true)}
              style={{
                paddingHorizontal: 14,
                paddingVertical: 12,
                borderRadius: 12,
                backgroundColor: inputBg,
                borderWidth: 1,
                borderColor: inputBorder,
              }}
            >
              <Text style={{ fontSize: 15, color: textColor }}>
                {value
                  ? dayjs(value).format("MMM D, YYYY")
                  : "Pick a date"}
              </Text>
            </Pressable>
            {pickerOpen ? (
              <DateTimePicker
                mode="date"
                value={value ? dayjs(value).toDate() : new Date()}
                onChange={(event: DateTimePickerEvent, selectedDate?: Date) => {
                  if (Platform.OS === "android") {
                    setPickerOpen(false);
                  }
                  if (event.type === "set" && selectedDate) {
                    onChange(dayjs(selectedDate).format("YYYY-MM-DD"));
                  }
                }}
              />
            ) : null}
            {Platform.OS === "ios" && pickerOpen ? (
              <Pressable
                onPress={() => setPickerOpen(false)}
                style={{
                  alignSelf: "flex-end",
                  paddingHorizontal: 12,
                  paddingVertical: 6,
                }}
              >
                <Text
                  style={{
                    color: isDark ? "#60a5fa" : "#3b82f6",
                    fontSize: 13,
                    fontWeight: "600",
                  }}
                >
                  Done
                </Text>
              </Pressable>
            ) : null}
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

      {updateTransaction.isPending ? (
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
            Saving…
          </Text>
        </View>
      ) : null}
    </Sheet>
  );
}