import { useCallback, useEffect, useRef, useState } from "react"
import { ChevronLeft, ChevronRight, X } from "lucide-react"
import { cn } from "cn"
import { Badge } from "@/components/ui/badge"

interface ActiveFiltersProps {
    filters: { key: string, label: string }[]
    onRemove: (key: string) => void
    className?: string
}

function ActiveFilters({ filters, onRemove, className }: ActiveFiltersProps) {
    const scrollRef = useRef<HTMLDivElement>(null)
    const contentRef = useRef<HTMLDivElement>(null)
    const [canScrollLeft, setCanScrollLeft] = useState(false)
    const [canScrollRight, setCanScrollRight] = useState(false)

    const updateScrollState = useCallback(() => {
        const element = scrollRef.current
        if (!element) return

        setCanScrollLeft(element.scrollLeft > 1)
        setCanScrollRight(element.scrollLeft + element.clientWidth < element.scrollWidth - 1)
    }, [])

    useEffect(() => {
        updateScrollState()

        const observer = new ResizeObserver(updateScrollState)
        if (scrollRef.current) observer.observe(scrollRef.current)
        if (contentRef.current) observer.observe(contentRef.current)

        return () => observer.disconnect()
    }, [updateScrollState])

    const scrollBy = (direction: 1 | -1) => {
        scrollRef.current?.scrollBy({ left: direction * 160, behavior: "smooth" })
    }

    const scrollButtonClass = "grid size-7 shrink-0 place-items-center rounded-md border border-border-default bg-background-surface text-foreground shadow-[0_4px_12px_-3px_rgba(45,33,29,0.18),0_1px_3px_rgba(45,33,29,0.1)] transition-colors hover:bg-background-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary"

    return (
        // h-12 + py-2: chừa chỗ cho bóng, vì vùng cuộn sẽ cắt phần tràn ra
        <div className={cn("flex h-12 min-w-0 items-center gap-1", className)}>
            {canScrollLeft && (
                <button
                    type="button"
                    className={scrollButtonClass}
                    onClick={() => scrollBy(-1)}
                    aria-label="Xem bộ lọc trước"
                >
                    <ChevronLeft className="size-4" />
                </button>
            )}

            <div
                ref={scrollRef}
                onScroll={updateScrollState}
                className="hide-scrollbar min-w-0 flex-1 overflow-x-auto"
            >
                <div ref={contentRef} className="flex w-max items-center gap-2 px-1 py-2">
                    {filters.map((filter) => {
                        const [field, ...rest] = filter.label.split(":")
                        const value = rest.join(":").trim()

                        return (
                            <Badge
                                key={filter.key}
                                tone="brand"
                                className="max-w-56 gap-1.5 overflow-hidden py-3.5 pl-3 pr-1.5 shadow-[0_6px_12px_-4px_rgba(194,84,10,0.6),inset_0_1px_0_rgba(255,255,255,0.3)]"
                            >
                                <span className="shrink-0 font-semibold text-badge-brand-fg">{field}: </span>
                                <span className="min-w-0 truncate text-xs font-bold">{value}</span>

                                <button
                                    type="button"
                                    onClick={() => onRemove(filter.key)}
                                    className="grid size-5 shrink-0 place-items-center rounded-md text-badge-brand-fg transition-colors hover:bg-badge-brand-fg/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-badge-brand-fg"
                                    aria-label={`Xoá bộ lọc ${filter.label}`}
                                >
                                    <X className="size-3" strokeWidth={3} />
                                </button>
                            </Badge>
                        )
                    })}
                </div>
            </div>

            {canScrollRight && (
                <button
                    type="button"
                    className={scrollButtonClass}
                    onClick={() => scrollBy(1)}
                    aria-label="Xem bộ lọc tiếp theo"
                >
                    <ChevronRight className="size-4" />
                </button>
            )}
        </div>
    )
}

export default ActiveFilters