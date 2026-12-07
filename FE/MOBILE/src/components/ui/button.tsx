import { cn } from "@/lib/utils"
import { cva, type VariantProps } from "class-variance-authority"
import { Platform, Pressable } from "react-native"

import { TextClassContext } from "@/components/ui/text"

// Source: React Native Reusables (shadcn/ui port) — components/ui/button.tsx
const buttonVariants = cva(
    cn(
        "group shrink-0 flex-row items-center justify-center gap-2 rounded-md shadow-none",
        Platform.select({
            web: "focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 whitespace-nowrap outline-none transition-all focus-visible:ring-[3px] disabled:pointer-events-none",
        })
    ),
    {
        variants: {
            variant: {
                default: "bg-primary active:bg-primary/90",
                destructive: "bg-destructive active:bg-destructive/90",
                outline: "border-border bg-background active:bg-accent border",
                secondary: "bg-secondary active:bg-secondary/80",
                ghost: "active:bg-accent",
                link: "",
            },
            size: {
                default: "h-10 px-4 py-2",
                sm: "h-9 gap-1.5 rounded-md px-3",
                lg: "h-12 rounded-md px-6",
                icon: "h-10 w-10",
            },
        },
        defaultVariants: {
            variant: "default",
            size: "default",
        },
    }
)

const buttonTextVariants = cva(
    cn(
        "text-foreground text-sm font-medium",
        Platform.select({ web: "pointer-events-none transition-colors" })
    ),
    {
        variants: {
            variant: {
                default: "text-primary-foreground",
                destructive: "text-white",
                outline: "group-active:text-accent-foreground",
                secondary: "text-secondary-foreground",
                ghost: "group-active:text-accent-foreground",
                link: "text-primary group-active:underline",
            },
            size: {
                default: "",
                sm: "",
                lg: "",
                icon: "",
            },
        },
        defaultVariants: {
            variant: "default",
            size: "default",
        },
    }
)

type ButtonProps = React.ComponentProps<typeof Pressable> &
    React.RefAttributes<typeof Pressable> &
    VariantProps<typeof buttonVariants>

function Button({ className, variant, size, ...props }: ButtonProps) {
    return (
        <TextClassContext.Provider value={buttonTextVariants({ variant, size })}>
            <Pressable
                className={cn(props.disabled && "opacity-50", buttonVariants({ variant, size }), className)}
                role="button"
                {...props}
            />
        </TextClassContext.Provider>
    )
}

export { Button, buttonTextVariants, buttonVariants }
export type { ButtonProps }
