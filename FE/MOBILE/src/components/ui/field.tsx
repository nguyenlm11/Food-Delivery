import { cva, type VariantProps } from "class-variance-authority"
import * as React from "react"
import { Text, View } from "react-native"

import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"

// Source: shadcn/ui (web registry) — ui/field.tsx, ported to React Native.
// The web version relies on CSS `has-[...]` selectors that react-native-css
// cannot evaluate, so the label/content nesting is expressed with plain
// flex layout instead.
const fieldVariants = cva("w-full gap-2", {
    variants: {
        orientation: {
            vertical: "flex-col",
            horizontal: "flex-row items-center",
        },
    },
    defaultVariants: {
        orientation: "vertical",
    },
})

function FieldSet({ className, ...props }: React.ComponentProps<typeof View>) {
    return <View className={cn("flex-col gap-md", className)} {...props} />
}

function FieldLegend({ className, ...props }: React.ComponentProps<typeof Text>) {
    return <Text className={cn("text-body font-medium text-text-primary", className)} {...props} />
}

function FieldGroup({ className, ...props }: React.ComponentProps<typeof View>) {
    return <View className={cn("w-full flex-col gap-lg", className)} {...props} />
}

function Field({
    className,
    orientation = "vertical",
    ...props
}: React.ComponentProps<typeof View> & VariantProps<typeof fieldVariants>) {
    return <View className={cn(fieldVariants({ orientation }), className)} {...props} />
}

function FieldContent({ className, ...props }: React.ComponentProps<typeof View>) {
    return <View className={cn("flex-1 flex-col gap-xs", className)} {...props} />
}

function FieldLabel({ className, ...props }: React.ComponentProps<typeof Label>) {
    return <Label className={cn("text-body font-semibold text-text-label", className)} {...props} />
}

function FieldTitle({ className, ...props }: React.ComponentProps<typeof Text>) {
    return <Text className={cn("flex-row items-center gap-sm text-body font-medium text-text-primary", className)} {...props} />
}

function FieldDescription({ className, ...props }: React.ComponentProps<typeof Text>) {
    return <Text className={cn("text-caption font-normal text-text-secondary", className)} {...props} />
}

function FieldSeparator({ children, className, ...props }: React.ComponentProps<typeof View>) {
    return (
        <View className={cn("flex-row items-center gap-sm", className)} {...props}>
            <Separator className="flex-1" />
            {children ? <Text className="text-body font-medium text-text-label">{children}</Text> : null}
            <Separator className="flex-1" />
        </View>
    )
}

function FieldError({
    className,
    children,
    errors,
    ...props
}: React.ComponentProps<typeof Text> & {
    errors?: { message?: string }[]
}) {
    const content = React.useMemo(() => {
        if (children) {
            return children
        }

        if (!errors) {
            return null
        }

        if (errors.length === 1 && errors[0]?.message) {
            return errors[0].message
        }

        return errors.map((error, index) => error?.message ?? "").filter(Boolean).join("\n")
    }, [children, errors])

    if (!content) {
        return null
    }

    return (
        <Text role="alert" className={cn("text-body font-normal color-red-600", className)} {...props}>
            {content}
        </Text>
    )
}

export {
    Field,
    FieldContent,
    FieldDescription,
    FieldError,
    FieldGroup,
    FieldLabel,
    FieldLegend,
    FieldSeparator,
    FieldSet,
    FieldTitle,
}
