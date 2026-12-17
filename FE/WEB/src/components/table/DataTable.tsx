import type { ReactNode } from "react"
import type { LucideIcon } from "lucide-react"
import { ArrowDown, ArrowUp, ChevronDown, ChevronUp, ChevronsUpDown } from "lucide-react"
import { useMemo } from "react"
import { cn } from "cn"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table"
import { Button } from "../ui/button"
import EmptyState from "../ui/empty-state"
import { Skeleton } from "../ui/skeleton"
import type { SortOrder } from "@/types/common"

interface DataTableRow {
    id: string
    cells: ReactNode[]
}

interface DataTableColumn {
    label: string
    className?: string
    sortKey?: string
    sortOrder?: SortOrder | null
    onSort?: (sortKey: string, sortOrder?: SortOrder) => void
}

type DataTableHeader = string | DataTableColumn

interface DataTableProps {
    headers: DataTableHeader[]
    rows: DataTableRow[]
    emptyMessage?: ReactNode
    emptyDescription?: ReactNode
    emptyIcon?: LucideIcon
    emptyAction?: ReactNode
    isLoading?: boolean
}

const soft = "shadow-[0_4px_12px_-3px_rgba(45,33,29,0.18),0_1px_3px_rgba(45,33,29,0.1)]"
const raised = "shadow-[0_6px_14px_-3px_rgba(194,84,10,0.55),inset_0_1px_0_rgba(255,255,255,0.3)]"

function toColumn(header: DataTableHeader): DataTableColumn {
    return typeof header === "string" ? { label: header } : header
}

function ColumnHeader({ column }: { column: DataTableColumn }) {
    if (!column.sortKey || !column.onSort) {
        return <span className="block whitespace-nowrap">{column.label}</span>
    }

    return (
        <Button
            variant="ghost"
            size="sm"
            onClick={() => column.onSort?.(column.sortKey as string)}
            aria-label={`Sắp xếp theo ${column.label}`}
            aria-sort={column.sortOrder === "asc" ? "ascending" : column.sortOrder === "desc" ? "descending" : "none"}
            className="-ml-2 h-8 gap-1.5 px-2 text-xs font-bold tracking-wide text-foreground uppercase active:translate-y-0!"
        >
            <span className="whitespace-nowrap">{column.label}</span>

            {column.sortOrder === "desc"
                ? <ArrowDown className="size-3.5 text-primary-strong" />
                : column.sortOrder === "asc" ? <ArrowUp className="size-3.5 text-primary-strong" /> : <ChevronsUpDown className="size-3.5 opacity-60" />}
        </Button>
    )
}

function DataTable({ headers, rows, emptyMessage, emptyDescription, emptyIcon, emptyAction, isLoading = false }: DataTableProps) {
    const columns = useMemo(() => headers.map(toColumn), [headers])
    const sortableColumns = columns.filter(column => column.sortKey && column.onSort)

    if (!isLoading && rows.length === 0) {
        return (
            <div className="flex min-h-0 flex-1 items-center justify-center">
                <EmptyState
                    title={emptyMessage}
                    description={emptyDescription}
                    icon={emptyIcon}
                    action={emptyAction}
                />
            </div>
        )
    }

    return (
        <>
            <Table containerClassName="max-md:hidden" className="min-w-250 table-fixed text-left">
                <TableHeader className="bg-background-surface-tinted">
                    <TableRow>
                        {columns.map((column, index) => (
                            <TableHead key={index} className={cn("font-bold text-foreground", column.className)}>
                                <ColumnHeader column={column} />
                            </TableHead>
                        ))}
                    </TableRow>
                </TableHeader>

                <TableBody className="font-medium [&_tr]:h-15">
                    {isLoading
                        ? Array.from({ length: 10 }, (_, rowIndex) => (
                            <TableRow key={rowIndex}>
                                {columns.map((column, cellIndex) => (
                                    <TableCell key={cellIndex} className={cn(column.className, "overflow-hidden")}>
                                        <Skeleton className={cn("h-4 min-w-auto", cellIndex === 0)} />
                                    </TableCell>
                                ))}
                            </TableRow>
                        ))
                        : rows.map((row, rowIndex) => (
                            <TableRow
                                key={row.id}
                                className="table-row-in transition-colors hover:bg-background-surface-hover [&:hover>td:first-child]:shadow-[inset_4px_0_0_var(--primary)]"
                                style={{ animationDelay: `${Math.min(rowIndex, 8) * 40}ms` }}
                            >
                                {row.cells.map((cell, index) => (
                                    <TableCell key={`${row.id}-${index}`} className={cn(columns[index]?.className, "overflow-hidden")}>
                                        {cell}
                                    </TableCell>
                                ))}
                            </TableRow>
                        ))}
                </TableBody>
            </Table>

            <div className="hide-scrollbar min-h-0 flex-1 overflow-y-auto md:hidden">
                {sortableColumns.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 border-b border-border-default px-4 py-3">
                        <span className="text-xs font-bold tracking-wide text-foreground uppercase">
                            Sắp xếp
                        </span>

                        {sortableColumns.map(column => (
                            <button
                                key={column.sortKey}
                                type="button"
                                onClick={() => column.onSort?.(column.sortKey as string)}
                                aria-label={`Sắp xếp theo ${column.label}`}
                                className={cn(
                                    "inline-flex min-h-9 items-center gap-1 rounded-md border px-3 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                    column.sortOrder
                                        ? cn("border-transparent bg-primary text-white", raised)
                                        : cn("border-border-default bg-background-surface text-foreground", soft)
                                )}
                            >
                                {column.label}

                                {column.sortOrder === "asc" && <ChevronUp size={13} className="size-3" />}
                                {column.sortOrder === "desc" && <ChevronDown size={13} className="size-3" />}
                            </button>
                        ))}
                    </div>
                )}

                <ul className="space-y-3 p-3">
                    {isLoading
                        ? Array.from({ length: 10 }, (_, rowIndex) => (
                            <li key={rowIndex} className={cn("space-y-3 rounded-xl border border-border-default p-4", soft)}>
                                <Skeleton className="h-5 w-2/5" />
                                <Skeleton className="h-4 w-4/5" />
                                <Skeleton className="h-4 w-3/5" />
                            </li>
                        ))
                        : rows.map(row => {
                            const [title, ...rest] = row.cells
                            const actions = rest.length > 0 ? rest[rest.length - 1] : null
                            const details = rest.slice(0, -1)

                            return (
                                <li key={row.id} className={cn("rounded-xl border border-border-default bg-background-surface p-4", soft)}>
                                    <div className="min-w-0 text-sm font-bold wrap-break-word text-foreground">
                                        {title}
                                    </div>

                                    <dl className="mt-2.5 space-y-1.5">
                                        {details.map((cell, index) => (
                                            <div key={index} className="flex items-start justify-between gap-4">
                                                <dt className="shrink-0 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                                                    {columns[index + 1]?.label}
                                                </dt>
                                                <dd className="min-w-0 text-right text-sm font-medium wrap-break-word text-foreground">
                                                    {cell}
                                                </dd>
                                            </div>
                                        ))}
                                    </dl>

                                    {actions && (
                                        <div className="mt-3 flex justify-end">
                                            {actions}
                                        </div>
                                    )}
                                </li>
                            )
                        })}
                </ul>
            </div>
        </>
    )
}

export default DataTable