"use client";

import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const MAX_SPEC_ROWS = 30;
const MAX_KEY_LENGTH = 60;
const MAX_VALUE_LENGTH = 300;
const EMPTY_KEY_ERROR = "Tên thông số không được để trống.";

export type SpecRow = {
  id: string;
  key: string;
  value: string;
};

export type SpecRowsValidation = {
  specs: Record<string, string>;
  rowErrors: Record<string, string | null>;
  error: string | null;
  firstErrorRowId: string | null;
};

export function validateSpecRows(rows: SpecRow[]): SpecRowsValidation {
  const keyCounts = new Map<string, number>();

  for (const row of rows) {
    const key = row.key.trim();
    if (key) keyCounts.set(key, (keyCounts.get(key) ?? 0) + 1);
  }

  const rowErrors: Record<string, string | null> = {};
  let error: string | null = null;
  let firstErrorRowId: string | null = null;

  if (rows.length < 1 || rows.length > MAX_SPEC_ROWS) {
    error = "Thông số phải có từ 1 đến 30 dòng.";
  }

  for (const row of rows) {
    const key = row.key.trim();
    const value = row.value.trim();
    let rowError: string | null = null;

    if (!key) {
      rowError = EMPTY_KEY_ERROR;
    } else if (key.length > MAX_KEY_LENGTH) {
      rowError = "Tên thông số không được vượt quá 60 ký tự.";
    } else if ((keyCounts.get(key) ?? 0) > 1) {
      rowError = "Tên thông số không được trùng lặp.";
    } else if (value.length > MAX_VALUE_LENGTH) {
      rowError = "Giá trị thông số không được vượt quá 300 ký tự.";
    }

    rowErrors[row.id] = rowError;
    if (rowError) {
      firstErrorRowId ??= row.id;
      error ??= rowError;
    }
  }

  const specs: Record<string, string> = {};
  for (const row of rows) {
    const key = row.key.trim();
    if (!key || (keyCounts.get(key) ?? 0) > 1) continue;
    specs[key] = row.value.trim();
  }

  return { specs, rowErrors, error, firstErrorRowId };
}

function getNextRowId(rows: SpecRow[]): string {
  let max = 0;
  for (const row of rows) {
    const match = /^spec-(\d+)$/.exec(row.id);
    if (!match) continue;
    const value = Number(match[1]);
    if (Number.isSafeInteger(value) && value > max) max = value;
  }
  return `spec-${max + 1}`;
}

type SpecsEditorProps = {
  rows: SpecRow[];
  onRowsChange: (updater: (current: SpecRow[]) => SpecRow[]) => void;
  onEdit: () => void;
  disabled?: boolean;
  showErrors: boolean;
  errors?: string[];
};

const inputClassName =
  "min-h-11 rounded-none border-border bg-background font-mono text-xs focus-visible:ring-forest/30 sm:text-sm";

export function SpecsEditor({
  rows,
  onRowsChange,
  onEdit,
  disabled = false,
  showErrors,
  errors,
}: SpecsEditorProps) {
  const validation = validateSpecRows(rows);
  const atLimit = rows.length >= MAX_SPEC_ROWS;

  // Những message đã hiển thị inline từng dòng (rowErrors) không đưa vào danh sách
  // chung nữa — tránh lỗi specs bị lặp ở cả hai nơi (m4 T-413).
  const generalErrors = [
    ...(errors ?? []).filter(
      (message) =>
        !Object.values(validation.rowErrors).some(
          (rowMessage) => rowMessage === message,
        ),
    ),
  ];
  if (
    rows.length === 0 &&
    showErrors &&
    !generalErrors.includes("Thông số phải có từ 1 đến 30 dòng.")
  ) {
    generalErrors.push("Thông số phải có từ 1 đến 30 dòng.");
  }

  function addRow() {
    if (disabled || atLimit) return;
    onEdit();
    onRowsChange((current) => {
      if (current.length >= MAX_SPEC_ROWS) return current;
      return [...current, { id: getNextRowId(current), key: "", value: "" }];
    });
  }

  function updateRow(id: string, field: "key" | "value", value: string) {
    onEdit();
    onRowsChange((current) =>
      current.map((row) => (row.id === id ? { ...row, [field]: value } : row)),
    );
  }

  function removeRow(id: string) {
    onEdit();
    onRowsChange((current) => current.filter((row) => row.id !== id));
  }

  return (
    <div>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm leading-6 text-muted-foreground">
            Nhập từng dòng thông số kỹ thuật dạng tên và giá trị (ví dụ: Cảm biến — PAW3395).
            Tối đa 30 dòng, tên thông số không được trùng nhau.
          </p>
        </div>
        <p className="shrink-0 font-mono text-xs text-muted-foreground" aria-live="polite">
          {rows.length.toLocaleString("vi-VN")}/{MAX_SPEC_ROWS} dòng
        </p>
      </div>

      {generalErrors.length > 0 ? (
        <ul
          id="specs-errors"
          role="alert"
          className="mt-3 space-y-1 border-l-2 border-destructive pl-3 text-xs text-destructive"
        >
          {generalErrors.map((message) => (
            <li key={message}>{message}</li>
          ))}
        </ul>
      ) : null}

      {rows.length === 0 ? (
        <div className="mt-4 border border-dashed border-border bg-muted/20 px-4 py-6 text-center">
          <p className="text-sm text-muted-foreground">
            Chưa có thông số kỹ thuật nào. Thêm ít nhất 1 dòng để hiển thị trong bảng thông số
            của sản phẩm.
          </p>
        </div>
      ) : (
        <ul aria-label="Danh sách thông số kỹ thuật" className="mt-4 space-y-3">
          {rows.map((row, index) => {
            const rowError = validation.rowErrors[row.id] ?? null;
            // Hiển thị lỗi inline nhất quán (m3 T-413): chỉ hiện khi đã submit
            // (showErrors) hoặc khi dòng đã có nội dung; dòng mới trống chưa submit
            // không "kêu" sớm gây khó chịu.
            const rowHasContent = row.key.trim() !== "" || row.value.trim() !== "";
            const visibleError = !showErrors && !rowHasContent ? null : rowError;
            const keyId = `spec-key-${row.id}`;
            const valueId = `spec-value-${row.id}`;
            const errorId = `${keyId}-error`;

            return (
              <li
                key={row.id}
                className="grid gap-2 border-b border-border/60 pb-3 last:border-b-0 last:pb-0 sm:grid-cols-[minmax(0,0.85fr)_minmax(0,1.4fr)_auto] sm:items-start sm:border-b-0 sm:pb-0"
              >
                <div>
                  <label htmlFor={keyId} className="sr-only">
                    Tên thông số dòng {index + 1}
                  </label>
                  <Input
                    id={keyId}
                    name={`spec-key-${index + 1}`}
                    value={row.key}
                    onChange={(event) => updateRow(row.id, "key", event.target.value)}
                    disabled={disabled}
                    autoComplete="off"
                    placeholder="Tên thông số"
                    aria-invalid={Boolean(visibleError)}
                    aria-describedby={visibleError ? errorId : undefined}
                    className={inputClassName}
                  />
                </div>
                <div>
                  <label htmlFor={valueId} className="sr-only">
                    Giá trị thông số dòng {index + 1}
                  </label>
                  <Input
                    id={valueId}
                    name={`spec-value-${index + 1}`}
                    value={row.value}
                    onChange={(event) => updateRow(row.id, "value", event.target.value)}
                    disabled={disabled}
                    autoComplete="off"
                    placeholder="Giá trị"
                    aria-invalid={Boolean(visibleError)}
                    aria-describedby={visibleError ? errorId : undefined}
                    className={inputClassName}
                  />
                </div>
                <div className="flex justify-end sm:justify-start">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => removeRow(row.id)}
                    disabled={disabled}
                    aria-label={`Xóa thông số dòng ${index + 1}`}
                    className="min-h-11 rounded-none border-destructive/40 px-3 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
                  >
                    <Trash2 aria-hidden="true" />
                    Xóa
                  </Button>
                </div>
                {visibleError ? (
                  <p
                    id={errorId}
                    className="text-xs text-destructive sm:col-span-2 sm:col-start-1"
                  >
                    {visibleError}
                  </p>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Button
          id="specs-add"
          type="button"
          variant="outline"
          onClick={addRow}
          disabled={disabled || atLimit}
          aria-describedby={generalErrors.length > 0 ? "specs-errors" : undefined}
          className="min-h-10 rounded-none px-3 text-xs"
        >
          <Plus aria-hidden="true" />
          Thêm thông số
        </Button>
        {atLimit ? (
          <p className="text-xs text-muted-foreground">Đã đạt tối đa 30 dòng thông số.</p>
        ) : null}
      </div>
    </div>
  );
}
