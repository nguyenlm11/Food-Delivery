import type { ReactNode } from "react"
import { MoreVertical } from "lucide-react"
import { Button } from "../ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../ui/dropdown-menu"

interface RowAction {
    label: string
    icon: ReactNode
    onClick?: () => void
}

interface RowActionsProps {
    actions: Array<RowAction | false>
}

function RowActions({ actions }: RowActionsProps) {
    const visibleActions = actions.filter((action) => action !== false)

    return (
        <div className="flex justify-center">
            <DropdownMenu modal={false}>
                <DropdownMenuTrigger
                    render={
                        <Button
                            variant="ghost"
                            size="sm"
                            aria-label="Thao tác"
                            className="text-foreground transition-all duration-200 active:translate-y-px active:shadow-[inset_0_3px_6px_rgba(45,33,29,0.25)] active:duration-75 data-popup-open:bg-background-surface-hover data-popup-open:text-foreground"
                        />
                    }
                >
                    <MoreVertical strokeWidth={2.5} />
                </DropdownMenuTrigger>

                <DropdownMenuContent align="center" side="left" className="w-44 space-y-1 rounded-lg border bg-popover p-1.5 shadow-lg">
                    {visibleActions.map(action => (
                        <DropdownMenuItem
                            key={action.label}
                            className="min-h-10 gap-2.5 px-2.5 py-2 font-semibold text-foreground transition-all duration-200 focus:bg-background-surface-hover focus:text-foreground focus:**:text-foreground! active:translate-y-px active:shadow-[inset_0_3px_6px_rgba(45,33,29,0.25)] active:duration-75"
                            onClick={action.onClick}
                        >
                            {action.icon}
                            {action.label}
                        </DropdownMenuItem>
                    ))}
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    )
}

export default RowActions