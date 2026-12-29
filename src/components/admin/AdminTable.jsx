import { ChevronLeft, ChevronRight, SearchX } from "lucide-react";
import { useState } from "react";
import { SearchInput } from "@/components/common/SearchInput";
import { StateMessage } from "@/components/common/StateMessage";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const PAGE_SIZE = 8;

/**
 * A searchable, paged table. `columns` is [{ header, cell: (row) => node }],
 * `searchText` returns the text to search in, and `actions` draws the row's buttons.
 */
export function AdminTable({
  rows,
  columns,
  searchLabel,
  searchText,
  actions,
  toolbar,
  emptyTitle,
}) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const text = query.trim().toLowerCase();
  const found = rows.filter((row) => searchText(row).toLowerCase().includes(text));
  const pageCount = Math.max(1, Math.ceil(found.length / PAGE_SIZE));
  // Deleting the last row of the last page must not leave an empty page.
  const current = Math.min(page, pageCount - 1);
  const visible = found.slice(current * PAGE_SIZE, (current + 1) * PAGE_SIZE);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:justify-between">
        <SearchInput
          label={searchLabel}
          placeholder={searchLabel}
          value={query}
          onChange={(next) => {
            setQuery(next ?? "");
            setPage(0);
          }}
          className="w-full sm:max-w-sm"
        />
        {toolbar}
      </div>
      {found.length === 0 ? (
        <StateMessage
          icon={SearchX}
          title={rows.length === 0 ? emptyTitle : "Nothing matches your search"}
          description={rows.length === 0 ? undefined : "Try a shorter or different word."}
        />
      ) : (
        <Card className="overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                {columns.map((column) => (
                  <TableHead key={column.header} className="whitespace-nowrap px-4">
                    {column.header}
                  </TableHead>
                ))}
                <TableHead className="px-4 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visible.map((row) => (
                <TableRow key={row.id}>
                  {columns.map((column) => (
                    <TableCell key={column.header} className="px-4 py-3">
                      {column.cell(row)}
                    </TableCell>
                  ))}
                  <TableCell className="px-4 py-3">
                    <div className="flex justify-end gap-1">{actions(row)}</div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <div className="flex items-center justify-between gap-3 border-t px-4 py-3 text-sm">
            <p className="text-muted-foreground" aria-live="polite">
              {current * PAGE_SIZE + 1} to {current * PAGE_SIZE + visible.length} of {found.length}
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="icon"
                aria-label="Previous page"
                disabled={current === 0}
                onClick={() => setPage(current - 1)}
              >
                <ChevronLeft />
              </Button>
              <Button
                variant="outline"
                size="icon"
                aria-label="Next page"
                disabled={current >= pageCount - 1}
                onClick={() => setPage(current + 1)}
              >
                <ChevronRight />
              </Button>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
