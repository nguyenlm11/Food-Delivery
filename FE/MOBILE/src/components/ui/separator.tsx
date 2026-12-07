import { cn } from "@/lib/utils"
import * as SeparatorPrimitive from "@rn-primitives/separator"

// Source: React Native Reusables (shadcn/ui port) — components/ui/separator.tsx
function Separator({
    className,
    orientation = "horizontal",
    decorative = true,
    ...props
}: React.ComponentProps<typeof SeparatorPrimitive.Root>) {
    return (
        <SeparatorPrimitive.Root
            decorative={decorative}
            orientation={orientation}
            className={cn(
                "bg-border shrink-0",
                orientation === "horizontal" ? "h-[1px] w-full" : "h-full w-[1px]",
                className
            )}
            {...props}
        />
    )
}

export { Separator }
