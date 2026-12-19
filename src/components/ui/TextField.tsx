// import next
import type { InputHTMLAttributes, ReactNode, Ref, TextareaHTMLAttributes } from "react";

// import lib
import { cn } from "@/lib/cn";

const CONTROL =
  "w-full rounded-[14px] border bg-white px-4 text-[15px] text-ink placeholder:text-muted transition-colors focus:outline-none focus-visible:border-brand-strong focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-brand-strong disabled:bg-surface";

interface FieldFrameProps {
  id: string;
  label: string;
  error?: string | null;
  hint?: ReactNode;
  /** e.g. "12/100" — announced politely as the user types. */
  counter?: ReactNode;
  className?: string;
  children: ReactNode;
}

export const fieldErrorId = (id: string) => `${id}-error`;
export const fieldHintId = (id: string) => `${id}-hint`;

/** Label + control + hint/error/counter row, shared by inputs and textareas. */
const FieldFrame = ({ id, label, error, hint, counter, className, children }: FieldFrameProps) => (
  <div className={cn("flex flex-col", className)}>
    <label htmlFor={id} className="mb-1.5 text-sm font-bold text-ink">
      {label}
    </label>
    {children}
    {(error || hint || counter) && (
      <div className="mt-1.5 flex items-start gap-3 text-[13px] leading-[18px]">
        <div className="min-w-0 flex-1">
          {error ? (
            <p id={fieldErrorId(id)} className="font-semibold text-brand-strong">
              {error}
            </p>
          ) : hint ? (
            <p id={fieldHintId(id)} className="text-muted">
              {hint}
            </p>
          ) : null}
        </div>
        {counter && <p className="shrink-0 tabular-nums text-muted">{counter}</p>}
      </div>
    )}
  </div>
);

const describedBy = (id: string, error?: string | null, hint?: ReactNode) =>
  error ? fieldErrorId(id) : hint ? fieldHintId(id) : undefined;

export interface TextFieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "id">, Omit<FieldFrameProps, "children"> {
  /** Rendered inside the input's right edge (e.g. a show-password button). */
  trailing?: ReactNode;
  ref?: Ref<HTMLInputElement>;
}

export const TextField = ({
  id,
  label,
  error,
  hint,
  counter,
  trailing,
  className,
  ...input
}: TextFieldProps) => (
  <FieldFrame
    id={id}
    label={label}
    error={error}
    hint={hint}
    counter={counter}
    className={className}
  >
    <div className="relative">
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, error, hint)}
        className={cn(
          CONTROL,
          "h-12",
          trailing ? "pr-20" : undefined,
          error ? "border-brand-strong" : "border-[#A8A29E]"
        )}
        {...input}
      />
      {trailing && <div className="absolute inset-y-0 right-1 flex items-center">{trailing}</div>}
    </div>
  </FieldFrame>
);

export interface TextAreaFieldProps
  extends
    Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "id">,
    Omit<FieldFrameProps, "children"> {
  ref?: Ref<HTMLTextAreaElement>;
}

export const TextAreaField = ({
  id,
  label,
  error,
  hint,
  counter,
  className,
  ...textarea
}: TextAreaFieldProps) => (
  <FieldFrame
    id={id}
    label={label}
    error={error}
    hint={hint}
    counter={counter}
    className={className}
  >
    <textarea
      id={id}
      aria-invalid={error ? true : undefined}
      aria-describedby={describedBy(id, error, hint)}
      className={cn(
        CONTROL,
        "min-h-[200px] resize-y py-3 leading-6",
        error ? "border-brand-strong" : "border-[#A8A29E]"
      )}
      {...textarea}
    />
  </FieldFrame>
);

export default TextField;
