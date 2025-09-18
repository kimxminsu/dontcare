import { forwardRef, type ComponentPropsWithoutRef, useId } from 'react';
import type { FieldError } from 'react-hook-form';
import { Label } from '@/shared/components/ui/label';
import { Input } from '@/shared/components/ui/input';
import { Button } from '@/shared/components/ui/button';

const DEFAULT_TEXTS = {
  LABEL: '이메일',
  PLACEHOLDER: 'email@example.com',
} as const;

interface EmailInputWithButtonProps extends Omit<ComponentPropsWithoutRef<'input'>, 'type'> {
  error?: FieldError | undefined;
  label?: string;
  placeholder?: string;
  description?: string | string[];
  persistentDescription?: boolean;
  className?: string;
  labelClassName?: string;
  inputClassName?: string;
  errorClassName?: string;
  descriptionClassName?: string;
  containerClassName?: string;
  type?: 'email';
  buttonText: string;
  buttonLoading?: boolean;
  buttonDisabled?: boolean;
  onButtonClick: () => void;
}

export const EmailInputWithButton = forwardRef<HTMLInputElement, EmailInputWithButtonProps>(
  (
    {
      label = DEFAULT_TEXTS.LABEL,
      placeholder = DEFAULT_TEXTS.PLACEHOLDER,
      error,
      description,
      persistentDescription,
      labelClassName,
      inputClassName,
      errorClassName,
      descriptionClassName,
      containerClassName,
      buttonText,
      buttonLoading = false,
      buttonDisabled = false,
      onButtonClick,
      ...props
    },
    ref,
  ) => {
    const generatedId = useId();
    const inputId = props.id || generatedId;

    return (
      <div className={`space-y-2 ${containerClassName || ''}`}>
        <Label htmlFor={inputId} className={`font-medium text-white ${labelClassName || ''}`}>
          {label}
        </Label>
        <div className="flex gap-2">
          <Input
            ref={ref}
            id={inputId}
            type="email"
            placeholder={placeholder}
            autoComplete="email"
            inputMode="email"
            className={`flex-1 border-white/20 bg-white/5 text-white placeholder:text-white/60 focus:border-white/40 focus:ring-white/20 ${inputClassName || ''}`}
            {...props}
          />
          <Button
            type="button"
            onClick={onButtonClick}
            disabled={buttonDisabled || buttonLoading}
            className="btn-cta-primary whitespace-nowrap px-4 py-2 text-sm"
          >
            {buttonLoading ? '전송 중...' : buttonText}
          </Button>
        </div>
        <div className="min-h-[1rem] space-y-1">
          {error && (
            <p className={`text-sm text-red-400 ${errorClassName || ''}`}>{error.message}</p>
          )}
          {description && (persistentDescription || !error) && (
            <div className={`text-sm text-white/80 ${descriptionClassName || ''}`}>
              {Array.isArray(description) ? (
                <ul className="list-inside list-disc space-y-1">
                  {description.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
              ) : (
                <p>{description}</p>
              )}
            </div>
          )}
        </div>
      </div>
    );
  },
);

EmailInputWithButton.displayName = 'EmailInputWithButton';
