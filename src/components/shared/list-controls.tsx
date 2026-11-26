"use client";

import { Search, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/shared/native-select";
import { useDebounce } from "@/hooks/use-debounce";
import { useUrlState } from "@/hooks/use-url-state";

/** Debounced search box synced to `?q=`. */
export function SearchInput({ placeholder = "Search…", param = "q" }: { placeholder?: string; param?: string }) {
  const { get, set } = useUrlState();
  const urlValue = get(param);
  const [value, setValue] = useState(urlValue);
  const debounced = useDebounce(value);

  useEffect(() => {
    if (debounced !== urlValue) set({ [param]: debounced || null });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only react to the debounced text
  }, [debounced]);

  return (
    <div className="relative w-full sm:max-w-xs">
      <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="pr-8 pl-8"
      />
      {value && (
        <button
          type="button"
          onClick={() => setValue("")}
          className="absolute top-1/2 right-2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          aria-label="Clear search"
        >
          <X className="size-4" />
        </button>
      )}
    </div>
  );
}

/** Select bound to a URL query param (filters and sorting). */
export function UrlSelect({
  param,
  label,
  options,
  allLabel = "All",
}: {
  param: string;
  label: string;
  options: { value: string; label: string }[];
  allLabel?: string | null;
}) {
  const { get, set } = useUrlState();
  return (
    <NativeSelect
      aria-label={label}
      value={get(param)}
      onChange={(e) => set({ [param]: e.target.value || null })}
      className="w-full sm:w-44"
    >
      {allLabel !== null && <option value="">{`${label}: ${allLabel}`}</option>}
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {allLabel === null ? `${label}: ${o.label}` : o.label}
        </option>
      ))}
    </NativeSelect>
  );
}

export function Toolbar({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">{children}</div>;
}
