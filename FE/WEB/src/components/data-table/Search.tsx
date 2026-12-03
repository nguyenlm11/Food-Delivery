import { Search as SearchIcon } from "lucide-react"
import { Input } from "@/components/ui/input"

interface SearchProps {
    value: string
    onChange: (value: string) => void
    onSearch: () => void
    placeholder?: string
}

function Search({ value, onChange, onSearch, placeholder }: SearchProps) {
    return (
        <form
            className="relative w-full"
            onSubmit={(event) => {
                event.preventDefault()
                onSearch()
            }}
        >
            <SearchIcon
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
            />

            <Input
                className="h-10 w-full rounded-xl border-border-default bg-background-surface pr-24 pl-9 transition-colors hover:border-border-strong focus-visible:border-ring"
                value={value}
                onChange={(event) => onChange(event.target.value)}
                onFocus={(event) => event.currentTarget.select()}
                placeholder={placeholder}
                aria-label={placeholder}
            />

            <button
                type="submit"
                className="absolute top-1/2 right-1 inline-flex h-8 -translate-y-1/2 items-center gap-1.5 rounded-lg bg-primary-hover px-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
                <SearchIcon className="size-4" />
                Tìm
            </button>
        </form>
    )
}

export default Search
