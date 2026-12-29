import { Search } from "lucide-react";
import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { cn } from "@/lib/utils";

/** Reports the text a moment after typing stops. */
export function SearchInput({ label, placeholder, value = "", onChange, className }) {
  const [text, setText] = useState(value);
  const settled = useDebouncedValue(text);

  useEffect(() => setText(value), [value]);
  useEffect(() => {
    if (settled !== value) onChange(settled || undefined);
    // Only typing reports a change; an outside change of `value` is copied in above.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settled]);

  return (
    <div className={cn("relative", className)}>
      <Search
        className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden="true"
      />
      <Input
        type="search"
        aria-label={label}
        placeholder={placeholder}
        value={text}
        onChange={(event) => setText(event.target.value)}
        className="pl-9"
      />
    </div>
  );
}
