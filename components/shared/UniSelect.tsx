"use client"

import * as React from "react"
import { Control, FieldPath, FieldValues } from "react-hook-form"
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"
import { Loader2 } from "lucide-react"

export interface SelectOption {
  label: string
  value: string
}

export interface AppSelectProps {
  value: string
  onValueChange: (value: string) => void
  options: SelectOption[]
  label?: string
  placeholder?: string
  className?: string
  triggerClassName?: string
  labelClassName?: string
  disabled?: boolean
  required?: boolean
  isLoading?: boolean
  size?: "sm" | "default"
  icon?: React.ReactNode
}

/**
 * Standalone modern Select component matching UniSelect & UniInput styling
 * for use in filters, modals, toolbars, and non-RHF forms.
 */
export function AppSelect({
  value,
  onValueChange,
  options,
  label,
  placeholder = "Select an option",
  className,
  triggerClassName,
  labelClassName,
  disabled = false,
  required = false,
  isLoading = false,
  size = "default",
  icon,
}: AppSelectProps) {
  const selectedOption = options.find((opt) => opt.value === value)
  const isFilteredActive = Boolean(
    value && value !== "all" && value !== "" && options.some((o) => o.value === "all")
  )

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {label && (
        <label
          className={cn(
            "text-xs font-semibold text-stone-700",
            labelClassName
          )}
        >
          {label}
          {required && <span className="text-destructive ms-1">*</span>}
        </label>
      )}
      <Select
        value={value || null}
        items={options}
        onValueChange={(val) => onValueChange(val ?? "")}
        disabled={disabled || isLoading}
      >
        <SelectTrigger
          size={size}
          className={cn(
            isFilteredActive &&
              "border-primary/45 bg-primary/[0.04] text-primary font-semibold",
            triggerClassName
          )}
        >
          {isLoading ? (
            <div className="flex items-center gap-2 text-stone-400">
              <Loader2 className="size-3.5 animate-spin text-primary" />
              <span>Loading...</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 min-w-0 flex-1">
              {icon && (
                <span
                  className={cn(
                    "shrink-0",
                    isFilteredActive ? "text-primary" : "text-stone-400"
                  )}
                >
                  {icon}
                </span>
              )}
              <SelectValue placeholder={placeholder}>
                {selectedOption ? selectedOption.label : undefined}
              </SelectValue>
            </div>
          )}
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}

interface UniSelectProps<TFieldValues extends FieldValues = FieldValues> {
  control: Control<TFieldValues>
  name: FieldPath<TFieldValues>
  label?: string
  placeholder?: string
  options: SelectOption[]
  className?: string
  triggerClassName?: string
  labelClassName?: string
  disabled?: boolean
  required?: boolean
  helperText?: string
  isLoading?: boolean
  icon?: React.ReactNode
  onChangeCallback?: (value: string) => void
}

export function UniSelect<TFieldValues extends FieldValues = FieldValues>({
  control,
  name,
  label,
  placeholder = "Select an option",
  options,
  className,
  triggerClassName,
  labelClassName,
  disabled = false,
  required = false,
  helperText,
  isLoading = false,
  icon,
  onChangeCallback,
}: UniSelectProps<TFieldValues>) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const selectedOption = options.find((opt) => opt.value === field.value)

        return (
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
              <Select
                value={field.value || null}
                items={options}
                onValueChange={(val) => {
                  const selectedVal = val ?? ""
                  field.onChange(selectedVal)
                  onChangeCallback?.(selectedVal)
                }}
                disabled={disabled || isLoading}
              >
                <SelectTrigger
                  className={cn(
                    "!w-full h-10.5 text-sm rounded-xl",
                    fieldState.error &&
                      "border-destructive focus-visible:ring-destructive/20",
                    triggerClassName
                  )}
                >
                  {isLoading ? (
                    <div className="flex items-center gap-2 text-stone-400">
                      <Loader2 className="size-3.5 animate-spin text-primary" />
                      <span>Loading...</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      {icon && (
                        <span className="text-stone-400 shrink-0">{icon}</span>
                      )}
                      <SelectValue placeholder={placeholder}>
                        {selectedOption ? selectedOption.label : undefined}
                      </SelectValue>
                    </div>
                  )}
                </SelectTrigger>
                <SelectContent>
                  {options.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormControl>
            {helperText && <p className="text-xs text-stone-400">{helperText}</p>}
            <FormMessage className="text-xs" />
          </FormItem>
        )
      }}
    />
  )
}
