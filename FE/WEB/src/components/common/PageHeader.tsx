import type { ReactNode } from "react"

interface PageHeaderProps {
    title: string
    description: string
    action?: ReactNode
}

export default function PageHeader({ title, description, action }: PageHeaderProps) {
    return (
        <div className="flex shrink-0 flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0 space-y-1.5">
                <h1 className="text-title font-bold text-text-strong">
                    {title}
                </h1>
                <p className="text-sm font-medium leading-relaxed text-text-secondary">
                    {description}
                </p>
            </div>

            {action && (
                <div className="shrink-0 *:font-bold *:shadow-[0_4px_12px_-3px_rgba(45,33,29,0.22),0_1px_3px_rgba(45,33,29,0.12)]">
                    {action}
                </div>
            )}
        </div>
    )
}