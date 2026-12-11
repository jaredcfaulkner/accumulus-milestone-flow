import { useId, useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { ArrowDropDownFilled, FilePlus02 } from "../icons/icons";

/*
 * Outlined inputs from the library: "Text Field/Outlined", "Select/Outlined" and "Switch".
 * Like their MUI counterparts, the label sits inside the field until it has a value
 * or focus, then floats into the top border.
 */

type FieldBase = { label: string; required?: boolean; helperText?: string; error?: boolean };

export function TextField({
  label,
  value,
  onChange,
  required,
  helperText,
  error,
  multiline,
  maxLength,
  type = "text",
}: FieldBase & {
  value: string;
  onChange: (value: string) => void;
  multiline?: boolean;
  maxLength?: number;
  type?: "text" | "date";
}) {
  const id = useId();
  const floated = value !== "" || type === "date";
  const common = {
    id,
    className: "ac-field__input",
    value,
    required,
    maxLength,
    "aria-invalid": error || undefined,
    "aria-describedby": helperText || maxLength ? `${id}-help` : undefined,
    onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(e.target.value),
  };
  return (
    <div className={`ac-field ${floated ? "is-filled" : ""} ${error ? "is-error" : ""} ${multiline ? "is-multiline" : ""}`}>
      <div className="ac-field__box">
        {multiline ? <textarea rows={3} {...common} /> : <input type={type} {...common} />}
        <label htmlFor={id} className="ac-field__label">
          {label}
          {required && " *"}
        </label>
        <fieldset className="ac-field__outline" aria-hidden="true">
          <legend>
            <span>
              {label}
              {required && " *"}
            </span>
          </legend>
        </fieldset>
      </div>
      {(helperText || maxLength) && (
        <div id={`${id}-help`} className="ac-field__helper">
          <span>{helperText}</span>
          {maxLength && (
            <span>
              {value.length}/{maxLength}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export function Select({
  label,
  value,
  options,
  onChange,
  required,
  helperText,
}: FieldBase & { value: string; options: readonly string[]; onChange: (value: string) => void }) {
  const id = useId();
  return (
    <div className={`ac-field ac-field--select ${value ? "is-filled" : ""}`}>
      <div className="ac-field__box">
        <select id={id} className="ac-field__input" value={value} required={required} onChange={(e) => onChange(e.target.value)}>
          <option value="" disabled hidden />
          {options.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
        <label htmlFor={id} className="ac-field__label">
          {label}
          {required && " *"}
        </label>
        <span className="ac-field__arrow">
          <ArrowDropDownFilled />
        </span>
        <fieldset className="ac-field__outline" aria-hidden="true">
          <legend>
            <span>
              {label}
              {required && " *"}
            </span>
          </legend>
        </fieldset>
      </div>
      {helperText && <div className="ac-field__helper">{helperText}</div>}
    </div>
  );
}

export function Switch({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <label className="ac-switch">
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="ac-switch__track" aria-hidden="true">
        <span className="ac-switch__knob" />
      </span>
      {label}
    </label>
  );
}

export function Checkbox({ label, checked, onChange, detail }: { label: string; detail?: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <label className="ac-checkbox">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span>
        {label}
        {detail && <small>{detail}</small>}
      </span>
    </label>
  );
}

/** "Slot 01" of the Import Document modal: a dashed drop zone that also opens the file picker. */
export function FileDropzone({ file, onFile }: { file: { name: string } | null; onFile: (file: File | null) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files[0]) onFile(e.dataTransfer.files[0]);
  };
  return (
    <div
      className={`ac-dropzone ${dragging ? "is-dragging" : ""} ${file ? "has-file" : ""}`}
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
    >
      <input ref={input} type="file" hidden onChange={(e) => onFile(e.target.files?.[0] ?? null)} />
      <FilePlus02 />
      {file ? (
        <>
          <span className="ac-dropzone__name">{file.name}</span>
          <button type="button" className="ac-link" onClick={() => onFile(null)}>
            Remove
          </button>
        </>
      ) : (
        <>
          <button type="button" className="ac-dropzone__select" onClick={() => input.current?.click()}>
            Select a file
          </button>
          <span className="ac-dropzone__hint">or drag and drop it here</span>
        </>
      )}
    </div>
  );
}
