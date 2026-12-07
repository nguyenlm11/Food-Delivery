import { cn } from "@/lib/utils"
import { Platform, TextInput } from "react-native"

// Source: React Native Reusables (shadcn/ui port) — components/ui/input.tsx
function Input({ className, ...props }: React.ComponentProps<typeof TextInput> & React.RefAttributes<TextInput>) {
    return (
        <TextInput
            className={cn(
                "border-input bg-background text-foreground h-10 w-full min-w-0 flex-row items-center rounded-md border px-3 py-1 text-base leading-5",
                props.editable === false &&
                    cn("opacity-50", Platform.select({ web: "disabled:pointer-events-none disabled:cursor-not-allowed" })),
                Platform.select({
                    web: "placeholder:text-muted-foreground outline-none transition-[color,box-shadow]",
                    native: "placeholder:text-muted-foreground/50",
                }),
                className
            )}
            {...props}
        />
    )
}

export { Input }
