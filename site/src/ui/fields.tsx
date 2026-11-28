// Form fields: the label and the hint sit above the box, the messages under
// it. What the user types is set in the typewriter face, like the output.
import { type ReactNode, useId, useState } from "react";
import type { FieldApi } from "../lib/useForm.ts";

type FieldProps = {
  form: FieldApi;
  /** A dotted path into the form values, e.g. "items.0.price". */
  name: string;
  label: string;
  hint?: string;
  optional?: boolean;
};

type BoxProps = Omit<FieldProps, "form" | "name"> & {
  id: string;
  errors: readonly string[];
  children: ReactNode;
};

const describedBy = (id: string, hint: unknown, errors: readonly string[]) =>
  [hint ? `${id}-hint` : "", errors.length > 0 ? `${id}-errors` : ""]
    .filter(Boolean)
    .join(" ") || undefined;

const fieldClass = (errors: readonly string[]) =>
  errors.length > 0 ? "field field-invalid" : "field";

const Optional = () => <span className="field-optional"> (optional)</span>;

const Hint = ({ id, hint }: { id: string; hint?: string }) =>
  hint ? (
    <p className="field-hint" id={`${id}-hint`}>
      {hint}
    </p>
  ) : null;

type ErrorsProps = { id: string; errors: readonly string[] };

// The colour and the icon are not the only signs: screen readers get "Error:".
const Errors = ({ id, errors }: ErrorsProps) =>
  errors.length > 0 ? (
    <ul className="field-errors" id={`${id}-errors`}>
      {errors.map((message) => (
        <li key={message}>
          <span className="visually-hidden">Error: </span>
          {message}
        </li>
      ))}
    </ul>
  ) : null;

const Box = ({ id, label, hint, optional, errors, children }: BoxProps) => (
  <div className={fieldClass(errors)}>
    <label className="field-label" htmlFor={id}>
      {label}
      {optional && <Optional />}
    </label>
    <Hint id={id} hint={hint} />
    {children}
    <Errors id={id} errors={errors} />
  </div>
);

const text = (value: unknown) =>
  typeof value === "string" || typeof value === "number" ? String(value) : "";

type TextFieldProps = FieldProps & {
  type?: "text" | "email" | "password" | "date" | "datetime-local" | "url";
  placeholder?: string;
  inputMode?: "numeric" | "decimal" | "email" | "url";
  autoComplete?: string;
  /** Renders a textarea with this many rows. */
  rows?: number;
};

export const TextField = ({ form, name, rows, ...props }: TextFieldProps) => {
  const id = useId();
  const [revealed, setRevealed] = useState(false);
  const { label, hint, optional, ...input } = props;
  const errors = form.errors(name);
  const password = input.type === "password";
  const shared = {
    id,
    value: text(form.get(name)),
    onBlur: () => form.touch(name),
    "aria-invalid": errors.length > 0 || undefined,
    "aria-describedby": describedBy(id, hint, errors),
    placeholder: input.placeholder,
  };
  const control = rows ? (
    <textarea
      {...shared}
      rows={rows}
      onChange={(event) => form.set(name, event.target.value)}
    />
  ) : (
    <input
      {...shared}
      type={password && revealed ? "text" : (input.type ?? "text")}
      inputMode={input.inputMode}
      autoComplete={input.autoComplete ?? "off"}
      // Never fix the spelling or the capitals of a password that is shown.
      spellCheck={password ? false : undefined}
      autoCapitalize={password ? "none" : undefined}
      onChange={(event) => form.set(name, event.target.value)}
    />
  );
  return (
    <Box id={id} label={label} hint={hint} optional={optional} errors={errors}>
      {password ? (
        <div className="field-control">
          {control}
          <button
            type="button"
            className="field-reveal"
            aria-pressed={revealed}
            aria-controls={id}
            onClick={() => setRevealed(!revealed)}
          >
            {revealed ? "Hide" : "Show"}
            <span className="visually-hidden"> {label.toLowerCase()}</span>
          </button>
        </div>
      ) : (
        control
      )}
    </Box>
  );
};

type Option = string | { value: string; label: string };

const optionOf = (option: Option) =>
  typeof option === "string" ? { value: option, label: option } : option;

type ChoiceProps = FieldProps & {
  options: readonly Option[];
  /** The label of the empty choice; without it there is none. */
  empty?: string;
};

export const SelectField = ({
  form,
  name,
  options,
  empty,
  ...props
}: ChoiceProps) => {
  const id = useId();
  const errors = form.errors(name);
  return (
    <Box id={id} errors={errors} {...props}>
      <select
        id={id}
        value={text(form.get(name))}
        onBlur={() => form.touch(name)}
        onChange={(event) => form.set(name, event.target.value)}
        aria-invalid={errors.length > 0 || undefined}
        aria-describedby={describedBy(id, props.hint, errors)}
      >
        {empty !== undefined && <option value="">{empty}</option>}
        {options.map(optionOf).map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </Box>
  );
};

export const RadioField = ({ form, name, options, ...props }: ChoiceProps) => {
  const id = useId();
  const errors = form.errors(name);
  return (
    <fieldset
      className={fieldClass(errors)}
      role="radiogroup"
      aria-labelledby={`${id}-label`}
      aria-invalid={errors.length > 0 || undefined}
      aria-describedby={describedBy(id, props.hint, errors)}
    >
      <legend className="field-label" id={`${id}-label`}>
        {props.label}
        {props.optional && <Optional />}
      </legend>
      <Hint id={id} hint={props.hint} />
      <div className="choices">
        {options.map(optionOf).map((option) => (
          <label key={option.value} className="choice">
            <input
              type="radio"
              name={id}
              checked={form.get(name) === option.value}
              onChange={() => form.set(name, option.value)}
              onBlur={() => form.touch(name)}
            />
            {option.label}
          </label>
        ))}
      </div>
      <Errors id={id} errors={errors} />
    </fieldset>
  );
};

export const CheckboxField = ({ form, name, label, hint }: FieldProps) => {
  const id = useId();
  const errors = form.errors(name);
  return (
    <div className={fieldClass(errors)}>
      <label className="choice" htmlFor={id}>
        <input
          id={id}
          type="checkbox"
          checked={form.get(name) === true}
          onChange={(event) => {
            form.set(name, event.target.checked);
            form.touch(name);
          }}
          aria-invalid={errors.length > 0 || undefined}
          aria-describedby={describedBy(id, hint, errors)}
        />
        {label}
      </label>
      <Hint id={id} hint={hint} />
      <Errors id={id} errors={errors} />
    </div>
  );
};

type FileFieldProps = FieldProps & { accept?: string; multiple?: boolean };

/** Stores a File, or a File[] with `multiple`. */
export const FileField = ({
  form,
  name,
  accept,
  multiple,
  ...props
}: FileFieldProps) => {
  const id = useId();
  const errors = form.errors(name);
  return (
    <Box id={id} errors={errors} {...props}>
      <input
        id={id}
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={(event) => {
          const files = [...(event.target.files ?? [])];
          form.set(name, multiple ? files : files[0]);
          form.touch(name);
        }}
        aria-invalid={errors.length > 0 || undefined}
        aria-describedby={describedBy(id, props.hint, errors)}
      />
    </Box>
  );
};

/** Fields side by side; they stack on narrow screens. */
export const Row = ({ children }: { children: ReactNode }) => (
  <div className="field-row">{children}</div>
);

/** Messages that belong to no single field, e.g. issues with an empty path. */
export const FormErrors = ({ errors }: { errors: readonly string[] }) =>
  errors.length > 0 ? (
    <ul className="field-errors form-errors" role="alert">
      {errors.map((message) => (
        <li key={message}>{message}</li>
      ))}
    </ul>
  ) : null;
