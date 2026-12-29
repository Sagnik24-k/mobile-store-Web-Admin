import { ArrowDown, ArrowUp, ArrowUpDown, SearchIcon, SearchX } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import { useNavigate } from "react-router";
import { Button, EmptyState } from "@/components/kit";
import { Card } from "@/components/ui/card";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";

export type Column<Row> = {
  header: string;
  cell: (row: Row) => ReactNode;
  /** Makes the column sortable. */
  sort?: (row: Row) => string | number;
  align?: "right";
  /** Hidden on narrow screens. */
  wide?: boolean;
};

type Props<Row> = {
  rows: Row[];
  columns: Column<Row>[];
  rowKey: (row: Row) => string;
  /** The words a row can be found by. */
  searchText?: (row: Row) => string;
  searchLabel?: string;
  /** Where a click on the row goes. The first cell should hold the link for keyboard users. */
  href?: (row: Row) => string;
  filters?: ReactNode;
  empty?: ReactNode;
  /** For long lists: the server searches and sends one page at a time. */
  paging?: Paging;
};

export type Paging = {
  /** Left out when the server cannot search in this list. */
  search?: string;
  onSearch?: (search: string) => void;
  page: number;
  pageSize: number;
  total: number;
  onPage: (page: number) => void;
};

/** Searchable, sortable table. Wide columns drop away on a phone instead of forcing a sideways scroll. */
export function DataTable<Row>({ rows, columns, rowKey, searchText, searchLabel, href, filters, empty, paging }: Props<Row>) {
  const navigate = useNavigate();
  const [ownSearch, setOwnSearch] = useState("");
  const search = paging?.search ?? ownSearch;
  const setSearch = paging?.onSearch ?? setOwnSearch;
  // Sorting one page of many would look like sorting everything.
  const sortable = !paging || paging.total <= rows.length;
  const [sort, setSort] = useState<{ column: number; down: boolean } | null>(null);
  const shown = useMemo(() => {
    const words = search.toLowerCase().split(/\s+/).filter(Boolean);
    const found =
      searchText && !paging && words.length
        ? rows.filter((row) => words.every((word) => searchText(row).toLowerCase().includes(word)))
        : rows;
    const value = sortable && sort && columns[sort.column]?.sort;
    if (!value) return found;
    return found.toSorted((a, b) => {
      const [x, y] = [value(a), value(b)];
      return (x < y ? -1 : x > y ? 1 : 0) * (sort.down ? -1 : 1);
    });
  }, [rows, columns, search, searchText, sort, sortable, paging]);

  return (
    <Card className="gap-0 py-0">
      {(searchText || paging?.onSearch || filters) && (
        <div className="flex flex-wrap items-center gap-3 border-b p-4">
          {(searchText || paging?.onSearch) && (
            <InputGroup className="w-full sm:w-80">
              <InputGroupAddon>
                <SearchIcon />
              </InputGroupAddon>
              <InputGroupInput
                type="search"
                aria-label={searchLabel ?? "Search"}
                placeholder={searchLabel ?? "Search"}
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </InputGroup>
          )}
          {filters}
        </div>
      )}
      {shown.length === 0 ? (
        rows.length === 0 && empty && !search ? (
          empty
        ) : (
          <EmptyState icon={SearchX} title="Nothing found">
            {search ? `No match for “${search}”.` : "There is nothing in this list."}
          </EmptyState>
        )
      ) : (
        <Table>
          <TableHeader className="bg-muted">
            <TableRow className="hover:bg-transparent">
              {columns.map((column, index) => {
                const active = sort?.column === index;
                const Arrow = !active ? ArrowUpDown : sort.down ? ArrowDown : ArrowUp;
                return (
                  <TableHead
                    key={column.header}
                    aria-sort={active ? (sort.down ? "descending" : "ascending") : undefined}
                    className={cn(column.align === "right" && "text-right", column.wide && "hidden lg:table-cell")}
                  >
                    {column.sort && sortable ? (
                      <button
                        type="button"
                        className="-mx-1 inline-flex h-8 items-center gap-1 rounded px-1 hover:text-foreground"
                        onClick={() => setSort({ column: index, down: active ? !sort.down : false })}
                      >
                        {column.header}
                        <Arrow className={cn("size-3", !active && "opacity-40")} aria-hidden />
                      </button>
                    ) : (
                      column.header
                    )}
                  </TableHead>
                );
              })}
            </TableRow>
          </TableHeader>
          <TableBody>
            {shown.map((row) => (
              <TableRow
                key={rowKey(row)}
                className={href && "cursor-pointer"}
                onClick={
                  href &&
                  ((event) => {
                    if (!(event.target as HTMLElement).closest("a,button")) void navigate(href(row));
                  })
                }
              >
                {columns.map((column) => (
                  <TableCell
                    key={column.header}
                    className={cn(
                      column.align === "right" && "text-right tabular-nums",
                      column.wide && "hidden lg:table-cell",
                    )}
                  >
                    {column.cell(row)}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
      {paging && paging.total > paging.pageSize && (
        <div className="flex items-center justify-between gap-3 border-t px-4 py-3 text-sm text-muted-foreground">
          <span>
            {(paging.page - 1) * paging.pageSize + 1} to {Math.min(paging.page * paging.pageSize, paging.total)} of {paging.total}
          </span>
          <span className="flex gap-2">
            <Button variant="outline" size="sm" disabled={paging.page <= 1} onClick={() => paging.onPage(paging.page - 1)}>
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={paging.page * paging.pageSize >= paging.total}
              onClick={() => paging.onPage(paging.page + 1)}
            >
              Next
            </Button>
          </span>
        </div>
      )}
    </Card>
  );
}
