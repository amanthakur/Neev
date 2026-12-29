"use client";

import { useId, useMemo, useState, type ComponentProps, type ReactNode } from "react";
import { cx } from "../lib/cx.ts";
import { useLabels } from "../lib/labels.tsx";
import { useControllable } from "../lib/hooks.ts";
import { Icon } from "../lib/icons.tsx";
import { Button } from "./button.tsx";
import { Checkbox } from "./choice.tsx";
import { EmptyState } from "./feedback.tsx";
import { Input, Select } from "./field.tsx";

/* ---------- Plain table parts ---------- */

/** A table whose wrapper scrolls sideways on small screens. Give it a `label`: it names the table and
 *  makes the scroll area reachable by keyboard. */
export function Table({ label, className, ...props }: ComponentProps<"table"> & { label?: string }) {
  return (
    <div className="nv-table-wrap" role={label ? "region" : undefined} aria-label={label} tabIndex={label ? 0 : undefined}>
      <table className={cx("nv-table", className)} {...props} />
    </div>
  );
}

/* ---------- Data table ---------- */

export type Column<T> = {
  /** A key of the row, or any unique id for a computed column. */
  key: string;
  header: ReactNode;
  /** What to show. Defaults to row[key]. */
  cell?: (row: T) => ReactNode;
  /** Lets people sort by this column. Uses `sortValue`, or row[key]. */
  sortable?: boolean;
  sortValue?: (row: T) => string | number | Date;
  /** Text the search box matches. Defaults to row[key] for strings and numbers. Return "" to skip. */
  searchValue?: (row: T) => string;
  align?: "start" | "end";
};

export type SortState = { key: string; direction: "asc" | "desc" };

export type DataTableProps<T> = {
  columns: Column<T>[];
  data: T[];
  /** A stable id for each row. */
  rowKey: (row: T) => string;
  /** Names the table and its search box, for example "Orders". */
  label: string;
  searchable?: boolean;
  searchPlaceholder?: string;
  pageSize?: number;
  pageSizes?: number[];
  initialSort?: SortState;
  /** Shown when there is no data at all. */
  empty?: ReactNode;
  /** Extra controls beside the search box. */
  toolbar?: ReactNode;
  /** Adds a checkbox to each row and one in the header for all rows that match the search. */
  selectable?: boolean;
  selected?: string[];
  defaultSelected?: string[];
  onSelectionChange?: (keys: string[]) => void;
  /** Buttons shown while rows are selected, like "Mark as shipped". `clear` empties the selection. */
  bulkActions?: (keys: string[], clear: () => void) => ReactNode;
  /** Names a row for its checkbox: "Select order #1042". Defaults to the row key. */
  rowLabel?: (row: T) => string;
  className?: string;
};

const valueOf = <T,>(row: T, key: string) => (row as Record<string, unknown>)[key];

/** A table people can search, sort and page through. Sortable headers are buttons and report
 *  aria-sort; the row count is announced as it changes. */
export function DataTable<T>({
  columns,
  data,
  rowKey,
  label,
  searchable = true,
  searchPlaceholder: searchPlaceholderProp,
  pageSize: initialPageSize = 10,
  pageSizes = [10, 20, 50],
  initialSort,
  empty,
  toolbar,
  selectable,
  selected,
  defaultSelected = [],
  onSelectionChange,
  bulkActions,
  rowLabel,
  className,
}: DataTableProps<T>) {
  const tr = useLabels();
  const searchPlaceholder = searchPlaceholderProp === undefined ? tr("Search") : searchPlaceholderProp;
  const id = useId();
  const [picked, setPicked] = useControllable<string[]>(selected, defaultSelected, onSelectionChange);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortState | undefined>(initialSort);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(initialPageSize);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return data;
    return data.filter((row) =>
      columns.some((c) => {
        const v = c.searchValue ? c.searchValue(row) : valueOf(row, c.key);
        return (typeof v === "string" || typeof v === "number") && String(v).toLowerCase().includes(q);
      }),
    );
  }, [data, columns, query]);

  const sorted = useMemo(() => {
    if (!sort) return filtered;
    const col = columns.find((c) => c.key === sort.key);
    if (!col) return filtered;
    const get = (row: T) => {
      const v = col.sortValue ? col.sortValue(row) : valueOf(row, col.key);
      return v instanceof Date ? v.getTime() : (v as string | number);
    };
    const dir = sort.direction === "asc" ? 1 : -1;
    return [...filtered].sort((a, b) => {
      const x = get(a);
      const y = get(b);
      if (typeof x === "number" && typeof y === "number") return (x - y) * dir;
      return String(x).localeCompare(String(y), undefined, { numeric: true, sensitivity: "base" }) * dir;
    });
  }, [filtered, columns, sort]);

  const pages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const current = Math.min(page, pages - 1);
  const rows = sorted.slice(current * pageSize, current * pageSize + pageSize);
  const from = sorted.length ? current * pageSize + 1 : 0;
  const to = Math.min(sorted.length, (current + 1) * pageSize);

  const pickedSet = new Set(picked);
  const matchingKeys = sorted.map(rowKey);
  const pickedMatching = matchingKeys.filter((k) => pickedSet.has(k)).length;
  const allState = pickedMatching === 0 ? false : pickedMatching === matchingKeys.length ? true : "mixed";
  const togglePick = (key: string) => setPicked(pickedSet.has(key) ? picked.filter((k) => k !== key) : [...picked, key]);
  const toggleAll = () =>
    setPicked(allState === true ? picked.filter((k) => !matchingKeys.includes(k)) : Array.from(new Set([...picked, ...matchingKeys])));
  const clearPicked = () => setPicked([]);
  const colCount = columns.length + (selectable ? 1 : 0);

  const toggle = (key: string) => {
    setSort((s) => (s?.key !== key ? { key, direction: "asc" } : s.direction === "asc" ? { key, direction: "desc" } : undefined));
    setPage(0);
  };

  return (
    <div className={cx("nv-data-table", className)}>
      {(searchable || toolbar || selectable) && (
        <div className="nv-data-table__toolbar">
          {searchable && (
            <div className="nv-data-table__search">
              <label htmlFor={`${id}-search`} className="nv-sr-only">
                {tr("Search")} {label.toLowerCase()}
              </label>
              <Input
                id={`${id}-search`}
                type="search"
                icon="search"
                placeholder={searchPlaceholder}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(0);
                }}
              />
            </div>
          )}
          {selectable && picked.length > 0 ? (
            <div className="nv-data-table__bulk" role="group" aria-label={tr("Selected rows")}>
              <span className="nv-data-table__bulk-count">{picked.length} {tr("selected")}</span>
              {bulkActions?.(picked, clearPicked)}
              <Button size="sm" variant="ghost" onClick={clearPicked}>
                {tr("Clear")}
              </Button>
            </div>
          ) : (
            toolbar && <div className="nv-data-table__tools">{toolbar}</div>
          )}
        </div>
      )}

      <div className="nv-data-table__frame">
        <Table label={label}>
          <thead>
            <tr>
              {selectable && (
                <th scope="col" className="nv-data-table__check">
                  <Checkbox
                    aria-label={tr("Select all {count} {items}", { count: matchingKeys.length, items: label.toLowerCase() })}
                    checked={allState === true}
                    indeterminate={allState === "mixed"}
                    disabled={matchingKeys.length === 0}
                    onChange={toggleAll}
                  />
                </th>
              )}
              {columns.map((c) => {
                const active = sort?.key === c.key ? sort.direction : undefined;
                return (
                  <th
                    key={c.key}
                    scope="col"
                    data-align={c.align}
                    aria-sort={active === "asc" ? "ascending" : active === "desc" ? "descending" : c.sortable ? "none" : undefined}
                  >
                    {c.sortable ? (
                      <button type="button" className="nv-data-table__sort" onClick={() => toggle(c.key)}>
                        {c.header}
                        <Icon name={active === "asc" ? "arrow-up" : active === "desc" ? "arrow-down" : "chevrons-up-down"} data-active={active ? "" : undefined} />
                      </button>
                    ) : (
                      c.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {rows.length ? (
              rows.map((row) => {
                const key = rowKey(row);
                const isPicked = pickedSet.has(key);
                return (
                <tr key={key} data-selected={isPicked ? "" : undefined}>
                  {selectable && (
                    <td className="nv-data-table__check">
                      <Checkbox aria-label={tr("Select {row}", { row: rowLabel ? rowLabel(row) : key })} checked={isPicked} onChange={() => togglePick(key)} />
                    </td>
                  )}
                  {columns.map((c) => (
                    <td key={c.key} data-align={c.align}>
                      {c.cell ? c.cell(row) : String(valueOf(row, c.key) ?? "")}
                    </td>
                  ))}
                </tr>
                );
              })
            ) : (
              <tr className="nv-data-table__empty-row">
                <td colSpan={colCount}>
                  {query ? (
                    <EmptyState
                      icon="search"
                      title={tr("No matches")}
                      description={`Nothing in ${label.toLowerCase()} matches “${query}”. Check the spelling, or search for something else.`}
                      action={
                        <Button size="sm" onClick={() => setQuery("")}>
                          {tr("Clear search")}
                        </Button>
                      }
                    />
                  ) : (
                    (empty ?? <EmptyState icon="inbox" title={tr("Nothing here yet")} />)
                  )}
                </td>
              </tr>
            )}
          </tbody>
        </Table>
      </div>

      <div className="nv-data-table__footer">
        <p aria-live="polite" className="nv-data-table__count">
          {sorted.length ? tr("{from}–{to} of {count}", { from, to, count: sorted.length }) : tr("No rows")}
        </p>
        <div className="nv-data-table__pager">
          <Select
            size="sm"
            aria-label={tr("Rows per page")}
            value={String(pageSize)}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setPage(0);
            }}
          >
            {pageSizes.map((n) => (
              <option key={n} value={n}>
                {n} {tr("per page")}
              </option>
            ))}
          </Select>
          <Button size="icon-sm" icon="chevron-left" aria-label={tr("Previous page")} disabled={current === 0} onClick={() => setPage(current - 1)} />
          <span className="nv-data-table__page">
            {tr("Page")} {current + 1} {tr("of")} {pages}
          </span>
          <Button size="icon-sm" icon="chevron-right" aria-label={tr("Next page")} disabled={current >= pages - 1} onClick={() => setPage(current + 1)} />
        </div>
      </div>
    </div>
  );
}
