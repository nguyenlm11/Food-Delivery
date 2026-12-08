import { type ComponentProps, type ComponentType, type ReactNode } from "react"
import { Text, TextInput, View, type TextInputProps } from "react-native"
import { CircleAlert, type LucideIcon } from "lucide-react-native"
import { styled } from "nativewind"

const FieldInput = styled(TextInput as ComponentType<Pick<TextInputProps, "style" | "placeholderTextColor">>, {
  className: "style",
  placeholderClassName: {
    target: false,
    nativeStyleMapping: { color: "placeholderTextColor" },
  },
}) as ComponentType<ComponentProps<typeof TextInput> & { className?: string, placeholderClassName?: string }>

type FormFieldProps = ComponentProps<typeof TextInput> & {
  label: string
  icon: LucideIcon
  error?: string
  trailing?: ReactNode
}

export default function FormField({ label, icon: Icon, error, trailing, className, style, placeholderTextColor, editable = true, ...inputProps }: FormFieldProps) {
  return (
    <View>
      <Text className="mb-2 text-base font-semibold text-foreground">{label}</Text>
      <View className={`h-14 flex-row items-center rounded-full border bg-input px-4 ${error ? "border-destructive" : "border-border"}`}>
        <Icon size={21} color={error ? "#D64545" : "#B8B0AD"} />
        <FieldInput
          accessibilityLabel={label}
          {...inputProps}
          className={`ml-3 h-full min-w-0 flex-1 py-0 text-base text-foreground placeholder:text-placeholder ${className || ""}`}
          placeholderClassName={placeholderTextColor ? undefined : "text-placeholder"}
          placeholderTextColor={placeholderTextColor}
          editable={editable}
          aria-invalid={Boolean(error)}
          accessibilityHint={error || inputProps.accessibilityHint}
          style={[{ flex: 1, minWidth: 0, height: "100%", paddingVertical: 0 }, style]}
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
