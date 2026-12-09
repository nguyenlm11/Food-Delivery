import { useId, type ComponentProps, type ReactNode } from "react"
import { View } from "react-native"
import { CircleAlert, type LucideIcon } from "lucide-react-native"
import { Input } from "../ui/input"
import { Label } from "../ui/label"
import { Text } from "../ui/text"
import { cn } from "../utils/cn"

type FormFieldProps = ComponentProps<typeof Input> & {
  label: string
  icon: LucideIcon
  error?: string
  trailing?: ReactNode
}

export default function FormField({ label, icon: Icon, error, trailing, className, editable = true, ...inputProps }: FormFieldProps) {
  const fieldId = useId()
  const inputId = inputProps.id || fieldId

  return (
    <View>
      <Label htmlFor={inputId} nativeID={`${inputId}-label`} className="mb-2 text-base font-semibold text-foreground">{label}</Label>
      <View className={cn("h-14 flex-row items-center rounded-full border bg-input px-4", error ? "border-destructive" : "border-border")}>
        <Icon size={21} color={error ? "#D64545" : "#B8B0AD"} />
        <Input
          accessibilityLabel={label}
          {...inputProps}
          id={inputId}
          className={cn("ml-3 h-full w-auto min-w-0 flex-1 rounded-none border-0 bg-transparent dark:bg-transparent px-0 py-0 text-base leading-normal text-foreground shadow-none placeholder:text-placeholder md:text-base sm:h-full", className)}
          editable={editable}
          aria-invalid={Boolean(error)}
          accessibilityHint={error || inputProps.accessibilityHint}
        />
        {trailing}
      </View>
      <View className="mt-1 h-5 flex-row items-center gap-1.5">
        {error ? <CircleAlert size={14} color="#D64545" accessible={false} /> : null}
        <Text accessibilityLiveRegion="polite" numberOfLines={1} className="flex-1 text-sm leading-5 text-destructive">
          {error || " "}
        </Text>
      </View>
    </View>
  )
}
