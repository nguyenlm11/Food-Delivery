import { ChevronLeft, ChevronRight } from "lucide-react"
import { cn } from "cn"
import { Field, FieldTitle } from "../ui/field"
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "../ui/select"

interface PaginationProps {
    currentPage: number
    totalPages: number
    totalItems: number
    pageSize?: number
    onPageChange: (page: number) => void
    onPageSizeChange: (pageSize: number) => void
}

const soft = "shadow-[0_4px_12px_-3px_rgba(45,33,29,0.18),0_1px_3px_rgba(45,33,29,0.1)]"
const raised = "shadow-[0_6px_14px_-3px_rgba(194,84,10,0.55),inset_0_1px_0_rgba(255,255,255,0.3)]"
const arrow = cn(
    "grid size-8 place-items-center rounded-lg border border-border-default bg-background-surface text-foreground transition-colors hover:bg-background-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40 disabled:shadow-none",
    soft
)

function Pagination({ currentPage, totalPages, totalItems, pageSize = 10, onPageChange, onPageSizeChange }: PaginationProps) {
    let pageNumbers: (number | "ellipsis")[]

    if (totalPages <= 7) {
        pageNumbers = Array.from({ length: totalPages }, (_, index) => index + 1)
    }
    else if (currentPage <= 4) {
        pageNumbers = [1, 2, 3, 4, 5, "ellipsis", totalPages]
    }
    else if (currentPage >= totalPages - 3) {
        pageNumbers = [1, "ellipsis", totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages]
    }
    else {
        pageNumbers = [1, "ellipsis", currentPage - 1, currentPage, currentPage + 1, "ellipsis", totalPages]
    }

    const firstItem = (currentPage - 1) * pageSize + 1
    const lastItem = Math.min(currentPage * pageSize, totalItems)

    return (
        <div className="flex shrink-0 flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <p className="text-sm text-muted-foreground">
                    <span className="font-bold tabular-nums text-foreground">{firstItem}–{lastItem}</span>
                    <span> trên </span>
                    <span className="font-bold tabular-nums text-foreground">{totalItems}</span>
                    <span> kết quả</span>
                </p>

                <Field orientation="horizontal" className="w-fit">
                    <FieldTitle className="hidden sm:block">
                        Số dòng mỗi trang
                    </FieldTitle>
                    <Select
                        value={String(pageSize)}
                        onValueChange={(value) => {
                            if (value) {
                                onPageSizeChange(Number(value))
                            }
                        }}
                    >
                        <SelectTrigger className={cn("h-8 w-20 rounded-lg border-border-default bg-background-surface font-semibold", soft)} aria-label="Số dòng mỗi trang">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent align="start">
                            <SelectGroup>
                                <SelectItem value="10">10</SelectItem>
                                <SelectItem value="12">12</SelectItem>
                                <SelectItem value="25">25</SelectItem>
                                <SelectItem value="50">50</SelectItem>
                            </SelectGroup>
                        </SelectContent>
                    </Select>
                </Field>
            </div>

            <nav aria-label="Phân trang" className="flex items-center gap-1.5">
                <button
                    type="button"
                    onClick={() => onPageChange(currentPage - 1)}
                    disabled={currentPage <= 1}
                    aria-label="Trang trước"
                    className={arrow}
                >
                    <ChevronLeft className="size-4" aria-hidden="true" />
                </button>

                <div className="flex items-center gap-1.5">
                    {pageNumbers.map((page, index) => (
                        page === "ellipsis" ? (
                            <span key={`ellipsis-${index}`} className="grid size-8 place-items-center text-sm text-muted-foreground">
                                …
                            </span>
                        ) : (
                            <button
                                key={page}
                                type="button"
                                onClick={() => onPageChange(page)}
                                aria-label={`Đi đến trang ${page}`}
                                aria-current={page === currentPage ? "page" : undefined}
                                className={cn(
                                    "grid size-8 place-items-center rounded-lg text-sm tabular-nums transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                    page === currentPage
                                        ? cn("bg-brand-primary font-bold text-white", raised)
                                        : cn("border border-border-default bg-background-surface font-semibold text-foreground hover:bg-background-surface-hover", soft)
                                )}
                            >
                                {page}
                            </button>
                        )
                    ))}
                </div>

                <button
                    type="button"
                    onClick={() => onPageChange(currentPage + 1)}
                    disabled={currentPage >= totalPages}
                    aria-label="Trang sau"
                    className={arrow}
                >
                    <ChevronRight className="size-4" aria-hidden="true" />
                </button>
            </nav>
        </div>
    )
}

export default Pagination