import * as LabelPrimitive from "@rn-primitives/label"
import { Platform } from "react-native"

import { cn } from "@/lib/utils"

// Source: React Native Reusables (shadcn/ui port) — components/ui/label.tsx
function Label({
    className,
    onPress,
    onLongPress,
    onPressIn,
    onPressOut,
    disabled,
    ...props
}: React.ComponentProps<typeof LabelPrimitive.Text>) {
    return (
        <LabelPrimitive.Root
            className={cn(
                "flex-row items-center gap-sm",
                Platform.select({
                    web: "select-none leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
                }),
                disabled && "opacity-50"
            )}
            onPress={onPress}
            onLongPress={onLongPress}
            onPressIn={onPressIn}
            onPressOut={onPressOut}
            disabled={disabled}
        >
            <LabelPrimitive.Text className={cn("text-foreground text-sm font-medium", className)} {...props} />
        </LabelPrimitive.Root>
    )
}

export { Label }
