import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  Text,
  TextInput,
  useColorScheme,
  View,
} from "react-native";
import { z } from "zod";

import { ACCOUNT_TYPES, formatLabel } from "@/modules/finance/constants";
import type { FinanceAccount } from "@/modules/finance/api";
import {
  useDeleteAccount,
  useUpdateAccount,
} from "@/modules/finance/queries";
import { Button, Sheet } from "@/modules/finance/components/Sheet";
import { Select } from "@/modules/finance/components/Select";

const formSchema = z.object({
  name: z.string().min(1, "Name is required"),
  type: z.string().min(1),
  balance: z.string().optional(),
  adjustmentAmount: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

type EditAccountModalProps = {
  account: FinanceAccount | null;
  visible: boolean;
  onClose: () => void;
};

type BalanceMode = "set" | "adjust";

export function EditAccountModal({
  account,
  visible,
  onClose,
}: EditAccountModalProps) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [balanceMode, setBalanceMode] = useState<BalanceMode>("set");

  const updateAccount = useUpdateAccount();
  const deleteAccount = useDeleteAccount();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      type: "checking",
      balance: "",
      adjustmentAmount: "",
    },
  });

  useEffect(() => {
    if (account && visible) {
      form.reset({
        name: account.name,
        type: account.type,
        balance: String(account.balance),
        adjustmentAmount: "",
      });
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setBalanceMode("set");
      setSubmitError(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [account, visible]);

  const inputBg = isDark ? "rgba(26, 27, 30, 0.8)" : "#f8f9fa";
  const inputBorder = isDark ? "rgba(255,255,255,0.08)" : "#dee2e6";
  const textColor = isDark ? "#C1C2C5" : "#1A1B1E";
  const labelColor = isDark ? "#ffffff" : "#1A1B1E";

  const onSubmit = form.handleSubmit(async (values) => {
    if (!account) return;
    setSubmitError(null);

    const body: {
      name: string;
      type: string;
      balance?: string;
      adjustmentAmount?: string;
    } = {
      name: values.name,
      type: values.type,
    };

    if (balanceMode === "set" && values.balance !== String(account.balance)) {
      body.balance = values.balance;
    }
    if (balanceMode === "adjust" && values.adjustmentAmount) {
      body.adjustmentAmount = values.adjustmentAmount;
    }

    try {
      await updateAccount.mutateAsync({ id: account.id, data: body });
      onClose();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Could not save");
    }
  });

  const confirmDelete = () => {
    if (!account) return;
    Alert.alert(
      "Delete account",
      `Delete "${account.name}"? This cannot be undone.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteAccount.mutateAsync(account.id);
              onClose();
            } catch (err) {
              setSubmitError(
                err instanceof Error ? err.message : "Could not delete",
              );
            }
          },
        },
      ],
    );
  };

  const accountTypeOptions = ACCOUNT_TYPES.map((t) => ({
    label: formatLabel(t),
    value: t,
  }));

  return (
    <Sheet
      visible={visible}
      onClose={onClose}
      title="Edit Account"
      footer={
        <>
          <Button
            label="Delete"
            variant="danger"
            onPress={confirmDelete}
            loading={deleteAccount.isPending}
          />
          <Button label="Cancel" variant="secondary" onPress={onClose} />
          <Button
            label="Save"
            onPress={onSubmit}
            loading={updateAccount.isPending}
          />
        </>
      }
    >
      <Controller
        control={form.control}
        name="name"
        render={({ field: { value, onChange }, fieldState }) => (
          <View style={{ gap: 6 }}>
            <Text style={{ fontSize: 13, fontWeight: "500", color: labelColor }}>
              Account Name *
            </Text>
            <TextInput
              value={value}
              onChangeText={onChange}
              placeholder="e.g. Primary Bank"
              placeholderTextColor={isDark ? "#6b7280" : "#9ca3af"}
              style={{
                paddingHorizontal: 14,
                paddingVertical: 12,
                borderRadius: 12,
                fontSize: 15,
                color: textColor,
                backgroundColor: inputBg,
                borderWidth: 1,
                borderColor: fieldState.error ? "#ef4444" : inputBorder,
              }}
            />
          </View>
        )}
      />

      <Controller
        control={form.control}
        name="type"
        render={({ field: { value, onChange } }) => (
          <Select
            label="Account Type"
            value={value}
            onChange={onChange}
            options={accountTypeOptions}
            placeholder="Select type"
          />
        )}
      />

      <View>
        <Text
          style={{
            fontSize: 13,
            fontWeight: "500",
            color: labelColor,
            marginBottom: 6,
          }}
        >
          Balance
        </Text>
        <View
          style={{
            flexDirection: "row",
            borderRadius: 12,
            overflow: "hidden",
            borderWidth: 1,
            borderColor: inputBorder,
            marginBottom: 12,
          }}
        >
          {(
            [
              { value: "set", label: "Set balance" },
              { value: "adjust", label: "Add / Subtract" },
            ] as const
          ).map((opt) => {
            const selected = balanceMode === opt.value;
            return (
              <Pressable
                key={opt.value}
                onPress={() => setBalanceMode(opt.value)}
                style={{
                  flex: 1,
                  paddingVertical: 10,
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
                    fontSize: 12,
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

        {balanceMode === "set" ? (
          <Controller
            control={form.control}
            name="balance"
            render={({ field: { value, onChange } }) => (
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
                  style={{
                    flex: 1,
                    paddingVertical: 12,
                    fontSize: 16,
                    color: textColor,
                  }}
                />
              </View>
            )}
          />
        ) : (
          <Controller
            control={form.control}
            name="adjustmentAmount"
            render={({ field: { value, onChange } }) => (
              <View style={{ gap: 4 }}>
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
                    keyboardType="numbers-and-punctuation"
                    placeholder="e.g. 5000 or -2000"
                    placeholderTextColor={isDark ? "#6b7280" : "#9ca3af"}
                    style={{
                      flex: 1,
                      paddingVertical: 12,
                      fontSize: 16,
                      color: textColor,
                    }}
                  />
                </View>
                <Text
                  style={{
                    fontSize: 12,
                    color: isDark ? "#9ca3af" : "#6b7280",
                  }}
                >
                  Use positive for income, negative for expense.
                </Text>
              </View>
            )}
          />
        )}
      </View>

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

      {updateAccount.isPending ? (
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