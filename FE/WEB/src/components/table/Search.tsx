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
                className="pointer-events-none absolute top-1/2 left-3 z-10 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
            />

            <Input
                className="h-10 w-full rounded-xl border-border-default bg-background-surface pr-24 pl-9 shadow-[0_4px_12px_-3px_rgba(45,33,29,0.18),0_1px_3px_rgba(45,33,29,0.1)] transition-[border-color,box-shadow] duration-200 hover:border-border-strong hover:shadow-[0_6px_16px_-3px_rgba(45,33,29,0.24),0_1px_3px_rgba(45,33,29,0.12)] focus-visible:border-ring focus-visible:shadow-[0_6px_18px_-4px_rgba(194,84,10,0.45)]"
                value={value}
                onChange={(event) => onChange(event.target.value)}
                onFocus={(event) => event.currentTarget.select()}
                placeholder={placeholder}
                aria-label={placeholder}
            />

            <button
                type="submit"
                className="absolute top-1/2 right-1 inline-flex h-8 -translate-y-1/2 items-center gap-1.5 rounded-lg bg-primary px-3 text-sm font-bold text-white shadow-[0_4px_10px_-2px_rgba(194,84,10,0.55),inset_0_1px_0_rgba(255,255,255,0.3)] transition-all duration-200 hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
                <SearchIcon className="size-4" />
                Tìm
            </button>
        </form>
    )
}

export default Search