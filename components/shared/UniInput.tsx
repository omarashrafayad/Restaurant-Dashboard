"use client";

import * as React from "react";
import { Control, FieldPath, FieldValues } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Eye, EyeOff } from "lucide-react";
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "../ui/form";

interface UniInputProps<TFieldValues extends FieldValues = FieldValues> {
  control: Control<TFieldValues>;
  name: FieldPath<TFieldValues>;
  label?: string;
  placeholder?: string;
  type?: React.HTMLInputTypeAttribute;
  className?: string;
  inputClassName?: string;
  labelClassName?: string;
  disabled?: boolean;
  required?: boolean;
  helperText?: string;
  autoComplete?: string;
  readOnly?: boolean;
  min?: string | number;
  step?: string | number;
}

export function UniInput<TFieldValues extends FieldValues = FieldValues>({
  control,
  name,
  label,
  placeholder = "",
  type = "text",
  className,
  inputClassName,
  labelClassName,
  disabled = false,
  required = false,
  helperText,
  autoComplete,
  readOnly,
}: UniInputProps<TFieldValues>) {
  const [showPassword, setShowPassword] = React.useState(false);
  const isPassword = type === "password";

  return (
    <FormField
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <FormItem className={cn("space-y-1.5", className)}>
          {label && (
            <FormLabel
              className={cn(
                "text-xs font-semibold text-stone-700 cursor-pointer",
                labelClassName
              )}
            >
              {label}
              {required && <span className="text-destructive ms-1">*</span>}
            </FormLabel>
          )}
          <FormControl>
            <div className="relative">
              <Input
                type={isPassword && showPassword ? "text" : type}
                placeholder={placeholder}
                disabled={disabled}
                autoComplete={autoComplete}
                readOnly={readOnly}
                className={cn(
                  "h-10.5 rounded-xl border px-3.5 shadow-none bg-white text-sm transition-all",
                  fieldState.error
                    ? "border-destructive focus-visible:ring-destructive/20"
                    : "border-stone-200/90 focus-visible:border-primary focus-visible:ring-primary/15",
                  isPassword ? "pe-11" : "",
                  inputClassName
                )}
                {...field}
              />
              {isPassword && (
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-0 end-0 px-3.5 flex items-center text-stone-400 hover:text-primary transition-colors focus:outline-none cursor-pointer"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              )}
            </div>
          </FormControl>
          {helperText && <p className="text-xs text-stone-400">{helperText}</p>}
          <FormMessage className="text-xs" />
        </FormItem>
      )}
    />
  );
}
