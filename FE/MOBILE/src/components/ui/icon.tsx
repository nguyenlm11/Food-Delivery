import { cn } from "@/lib/utils"
import type { LucideIcon, LucideProps } from "lucide-react-native"
import * as React from "react"

type IconProps = Omit<LucideProps, "color"> & {
    as: LucideIcon
    color?: string
} & React.RefAttributes<LucideIcon>

function Icon({ as: IconComponent, className, size = 24, color = "#000000", ...props }: IconProps) {
    return (
        <IconComponent
            className={cn(className)}
            size={size}
            color={color}
            {...props}
        />
    )
}

export { Icon }
