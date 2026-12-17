import { useState } from "react"
import { ListFilter, RotateCcw } from "lucide-react"
import { cn } from "cn"
import { Button } from "../ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover"

interface FilterGroup<T> {
    key: keyof T & string
    label: string
    options: {
        label: string
        value: string
    }[]
}

interface FilterProps<T> {
    values: T
    groups: FilterGroup<T>[]
    onApply: (values: T) => void
}

const soft = "shadow-[0_4px_12px_-3px_rgba(45,33,29,0.18),0_1px_3px_rgba(45,33,29,0.1)]"
const raised = "shadow-[0_6px_14px_-3px_rgba(194,84,10,0.55),inset_0_1px_0_rgba(255,255,255,0.3)]"

function Filter<T extends Record<keyof T, string>>({ values, groups, onApply }: FilterProps<T>) {
    const [isOpen, setIsOpen] = useState(false)
    const [draftValues, setDraftValues] = useState<T>(values)

    const isGroupFiltered = (group: FilterGroup<T>, source: T) => {
        const defaultValue = group.options[0]?.value
        return source[group.key] !== undefined && source[group.key] !== defaultValue
    }

    const activeFilterCount = groups.filter(group => isGroupFiltered(group, values)).length

    const clearFilters = () => {
        const defaults = Object.fromEntries(
            groups.map(group => [group.key, group.options[0]?.value ?? ""])
        ) as T

        setDraftValues(defaults)
        onApply(defaults)
    }

    return (
        <Popover
            open={isOpen}
            onOpenChange={(open) => {
                setIsOpen(open)
                if (open) {
                    setDraftValues(values)
                }
            }}
        >
            <PopoverTrigger
                render={
                    <Button
                        type="button"
                        variant="outline"
                        size="lg"
                        aria-label={activeFilterCount > 0 ? `Bộ lọc, ${activeFilterCount} điều kiện đang áp dụng` : "Bộ lọc"}
                        className={cn(
                            "h-10 shrink-0 gap-2 active:translate-y-0! rounded-xl border-border-default px-3.5 font-bold text-foreground hover:border-border-strong",
                            soft,
                            activeFilterCount > 0 && "border-brand-primary bg-brand-primary-soft text-brand-primary-strong hover:bg-brand-primary-soft"
                        )}
                    >
                        <ListFilter className="size-4" />
                        Bộ lọc
                        {activeFilterCount > 0 && (
                            <span className="grid size-5 place-items-center rounded-md bg-brand-primary text-[11px] font-bold text-badge-brand-fg">
                                {activeFilterCount}
                            </span>
                        )}
                    </Button>
                }
            />

            <PopoverContent align="end" sideOffset={8} className="w-80 gap-4 rounded-2xl p-4 shadow-[0_12px_30px_-6px_rgba(45,33,29,0.3)]">
                {groups.map((group) => {
                    const selectedValue = draftValues[group.key] ?? group.options[0]?.value ?? ""

                    return (
                        <div key={group.key} className="space-y-2">
                            <p className="text-xs font-bold tracking-wide text-foreground uppercase">{group.label}</p>

                            <div className="flex flex-wrap gap-2">
                                {group.options.map((option) => {
                                    const isSelected = selectedValue === option.value

                                    return (
                                        <button
                                            key={option.value}
                                            type="button"
                                            aria-pressed={isSelected}
                                            onClick={() => {
                                                setDraftValues((currentValues) => ({
                                                    ...currentValues,
                                                    [group.key]: option.value,
                                                }))
                                            }}
                                            className={cn(
                                                "inline-flex h-8 items-center gap-1.5 rounded-md border px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                                                    isSelected
                                                    ? cn("border-transparent bg-brand-primary font-bold text-white", raised)
                                                    : cn("border-border-default bg-background-surface font-semibold text-foreground hover:border-border-strong hover:bg-background-surface-hover", soft)
                                            )}
                                        >
                                            {option.label}
                                        </button>
                                    )
                                })}
                            </div>
                        </div>
                    )
                })}

                <div className="flex items-center justify-between gap-2 border-t border-border-default pt-3">
                    <Button type="button" variant="ghost" size="sm" className={"font-semibold text-foreground active:translate-y-0!"} onClick={clearFilters}>
                        <RotateCcw className="size-3.5" />
                        Xoá lọc
                    </Button>

                    <Button
                        type="button"
                        size="sm"
                        className={cn("font-bold text-white active:translate-y-0!", raised)}
                        onClick={() => {
                            onApply(draftValues)
                            setIsOpen(false)
                        }}
                    >
                        Áp dụng
                    </Button>
                </div>
            </PopoverContent>
        </Popover>
    )
}

export default Filter