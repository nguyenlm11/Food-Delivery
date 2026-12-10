import { useCallback, useEffect, useRef, useState } from "react"
import socket from "@/services/core/socket"
import type { ApiResponse, Pagination } from "@/types/core"
import type { SortOrder } from "@/types/common"

interface TableQueryFields {
    limit?: number
    page?: number
    search?: string
    sortBy?: string
    sortOrder?: SortOrder
}

interface UseTableQueryParams<TItem, TQuery extends TableQueryFields> {
    fetcher: (query: TQuery) => Promise<ApiResponse<unknown>>
    getItems: (response: ApiResponse<unknown>) => TItem[]
    socketEvents: string[]
    initialQuery?: NoInfer<TQuery>
    onError?: (error: unknown) => void
}

const readPagination = (response: unknown): Pagination | null => {
    if (typeof response !== "object" || response === null || !("data" in response)) return null
    const data = response.data
    if (typeof data !== "object" || data === null || !("pagination" in data)) return null
    const pagination = data.pagination
    if (typeof pagination !== "object" || pagination === null) return null
    return pagination as Pagination
}

function useApiList<TItem, TQuery extends TableQueryFields>({ fetcher, getItems, socketEvents, initialQuery, onError }: UseTableQueryParams<TItem, TQuery>) {
    const [query, setQuery] = useState<TQuery>(initialQuery ?? ({ limit: 10, page: 1 } as TQuery))
    const [items, setItems] = useState<TItem[]>([])
    const [pagination, setPagination] = useState<Pagination | null>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [searchInput, setSearchInput] = useState("")
    const [reloadKey, setReloadKey] = useState(0)
    const isSocketReloadRef = useRef(false)

    useEffect(() => {
        const loadData = async () => {
            if (isSocketReloadRef.current) {
                isSocketReloadRef.current = false
            } else {
                setIsLoading(true)
            }
            try {
                const response = await fetcher(query)
                setItems(getItems(response) ?? [])
                setPagination(readPagination(response))
            } catch (error) {
                setItems([])
                setPagination(null)
                onError?.(error)
            } finally {
                setIsLoading(false)
            }
        }
        loadData()
    }, [query, reloadKey])

    useEffect(() => {
        const handleReload = () => {
            isSocketReloadRef.current = true
            setReloadKey((current) => current + 1)
        }
        socketEvents.forEach((event) => socket.on(event, handleReload))
        return () => {
            socketEvents.forEach((event) => socket.off(event, handleReload))
        }
    }, [socketEvents.join(",")])

    const handleSort = useCallback((sortKey: string) => {
        setQuery((current) => Object.assign({}, current, {
            sortBy: sortKey,
            sortOrder: current.sortBy === sortKey ? (current.sortOrder === "asc" ? "desc" : "asc") : "asc",
            page: 1,
        }))
    }, [])

    const handleSearch = useCallback(() => {
        setQuery((current) => Object.assign({}, current, { search: searchInput.trim(), page: 1 }))
    }, [searchInput])

    const handlePageChange = useCallback((page: number) => {
        setQuery((current) => Object.assign({}, current, { page }))
    }, [])

    const handlePageSizeChange = useCallback((limit: number) => {
        setQuery((current) => Object.assign({}, current, { limit, page: 1 }))
    }, [])

    return { items, pagination, isLoading, query, setQuery, searchInput, setSearchInput, handleSort, handleSearch, handlePageChange, handlePageSizeChange }
}

export default useApiList
