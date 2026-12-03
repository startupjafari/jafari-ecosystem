import { CircleAlert } from 'lucide-react';
import { createContext, useContext, useId, type ComponentProps, type ReactNode } from 'react';
import { cn } from '../lib/cn';

export interface FieldContextValue {
  /** id of the control; the label points at it. */
  id: string;
  hintId?: string;
  errorId?: string;
  invalid: boolean;
  required: boolean;
  disabled: boolean;
}

const FieldContext = createContext<FieldContextValue | null>(null);

/** Field wiring for custom controls; null outside a Field. */
export function useFieldContext(): FieldContextValue | null {
  return useContext(FieldContext);
}

interface ControlA11yProps {
  id?: string;
  disabled?: boolean;
  required?: boolean;
  'aria-describedby'?: string;
  'aria-invalid'?: boolean | 'true' | 'false' | 'grammar' | 'spelling';
}

/**
 * Merge a control's own props with the surrounding Field: id, required,
 * disabled, aria-describedby (hint + error) and aria-invalid. Explicit props win.
 */
export function useFieldControlProps<P extends ControlA11yProps>(props: P, invalid?: boolean): P {
  const field = useContext(FieldContext);
  const describedBy =
    [props['aria-describedby'], field?.hintId, field?.errorId].filter(Boolean).join(' ') ||
    undefined;
  const isInvalid = invalid || field?.invalid;
  return {
    ...props,
    id: props.id ?? field?.id,
    disabled: props.disabled ?? field?.disabled ?? undefined,
    required: props.required ?? field?.required ?? undefined,
    'aria-describedby': describedBy,
    'aria-invalid': props['aria-invalid'] ?? (isInvalid ? true : undefined),
  };
}

export interface FieldProps extends Omit<ComponentProps<'div'>, 'children'> {
  label: ReactNode;
  /** Help text under the control (linked with aria-describedby). */
  hint?: ReactNode;
  /** Error message; also marks the control aria-invalid. */
  error?: ReactNode;
  required?: boolean;
  disabled?: boolean;
  /** Control id (generated when omitted). */
  id?: string;
  /** Show "Optional" after the label of non-required fields. */
  showOptional?: boolean;
  /** Hide the label visually (it stays the accessible name). */
  labelHidden?: boolean;
  /** stack = label above control; inline = label left, control right (switches). */
  layout?: 'stack' | 'inline';
  children: ReactNode;
}

/**
 * Label + control + hint + error. Input, Textarea, Select, Checkbox and Switch
 * read the Field context, so they are wired up without passing ids by hand.
 */
export function Field({
  label,
  hint,
  error,
  required = false,
  disabled = false,
  id,
  showOptional = false,
  labelHidden = false,
  layout = 'stack',
  className,
  children,
  ...props
}: FieldProps) {
  const autoId = useId();
  const controlId = id ?? `${autoId}-control`;
  const hintId = hint ? `${controlId}-hint` : undefined;
  const errorId = error ? `${controlId}-error` : undefined;
  const value: FieldContextValue = {
    id: controlId,
    hintId,
    errorId,
    invalid: Boolean(error),
    required,
    disabled,
  };

  const labelNode = (
    <label
      htmlFor={controlId}
      className={cn(
        'flex items-baseline gap-1.5 text-sm font-medium text-fg',
        disabled && 'opacity-60',
        labelHidden && 'sr-only',
      )}
    >
      {label}
      {required ? (
        <span aria-hidden="true" className="text-danger">
          *
        </span>
      ) : showOptional ? (
        <span className="text-xs font-normal text-fg-tertiary">Optional</span>
      ) : null}
    </label>
  );
  const hintNode = hint ? (
    <p id={hintId} className="text-caption text-fg-tertiary">
      {hint}
    </p>
  ) : null;
  const errorNode = error ? (
    <p id={errorId} className="flex items-start gap-1.5 text-caption text-danger">
      <CircleAlert aria-hidden="true" className="mt-px size-3.5 shrink-0" />
      <span>{error}</span>
    </p>
  ) : null;

  return (
    <FieldContext value={value}>
      {layout === 'inline' ? (
        <div className={cn('flex items-start justify-between gap-6', className)} {...props}>
          <div className="flex min-w-0 flex-col gap-1">
            {labelNode}
            {hintNode}
            {errorNode}
          </div>
          <div className="flex shrink-0 items-center pt-0.5">{children}</div>
        </div>
      ) : (
        <div className={cn('flex flex-col gap-2', className)} {...props}>
          {labelNode}
          {children}
          {hintNode}
          {errorNode}
        </div>
      )}
    </FieldContext>
  );
}
