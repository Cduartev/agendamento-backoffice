"use client";

import Link from "next/link";
import { startTransition, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
} from "@tanstack/react-table";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

type FilterOption = {
  label: string;
  value: string;
};

type SelectFilter = {
  key: string;
  placeholder: string;
  options: FilterOption[];
  value?: string;
};

export type EntityTableColumn<T extends object> = {
  title: React.ReactNode;
  key: string;
  dataIndex?: keyof T;
  sorter?: boolean;
  className?: string;
  headerClassName?: string;
  truncate?: boolean;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  render?: (value: any, record: T) => React.ReactNode;
};

type EntityTableProps<T extends object> = {
  rowKey: keyof T | ((record: T) => string);
  columns: EntityTableColumn<T>[];
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  searchValue?: string;
  searchPlaceholder?: string;
  selectFilters?: SelectFilter[];
  exportUrl?: string;
};

export function EntityTable<T extends object>({
  rowKey,
  columns: columnConfig,
  data,
  total,
  page,
  pageSize,
  searchValue,
  searchPlaceholder = "Buscar...",
  selectFilters = [],
  exportUrl,
}: EntityTableProps<T>) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [searchTerm, setSearchTerm] = useState(searchValue ?? "");
  const currentSort = searchParams.get("sort");
  const currentOrder = searchParams.get("order");
  const pageCount = Math.max(1, Math.ceil(total / pageSize));

  const updateQuery = (updates: Record<string, string | undefined>) => {
    const params = new URLSearchParams(searchParams.toString());

    Object.entries(updates).forEach(([key, value]) => {
      if (!value) {
        params.delete(key);
        return;
      }

      params.set(key, value);
    });

    if (!updates.page) {
      params.set("page", "1");
    }

    startTransition(() => {
      router.push(`${pathname}?${params.toString()}`);
    });
  };

  const columns = useMemo<ColumnDef<T>[]>(
    () =>
      columnConfig.map((column) => ({
        id: column.key,
        header: () => column.title,
        accessorFn: column.dataIndex ? (row) => row[column.dataIndex as keyof T] : undefined,
        cell: ({ row }) => {
          const record = row.original;
          const value = column.dataIndex ? record[column.dataIndex] : undefined;

          return (
            <div className={cn(column.className, column.truncate && "max-w-[16rem] truncate")}>
              {column.render ? column.render(value, record) : String(value ?? "-")}
            </div>
          );
        },
      })),
    [columnConfig],
  );

  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  const getNextSortOrder = (columnKey: string) => {
    if (currentSort !== columnKey) {
      return "asc";
    }

    if (currentOrder === "asc") {
      return "desc";
    }

    return undefined;
  };

  const renderSortIcon = (columnKey: string) => {
    if (currentSort !== columnKey) {
      return <ArrowUpDown className="size-4" />;
    }

    return currentOrder === "asc" ? <ArrowUp className="size-4" /> : <ArrowDown className="size-4" />;
  };

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-0">
        <div className="border-b border-border/70 px-4 py-4 md:px-6">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-1 flex-col gap-3 md:flex-row md:flex-wrap">
              <div className="relative min-w-0 flex-1 md:max-w-sm">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      updateQuery({ q: searchTerm || undefined });
                    }
                  }}
                  placeholder={searchPlaceholder}
                  className="pl-10"
                />
              </div>
              <Button
                variant="outline"
                className="self-start md:self-auto"
                onClick={() => updateQuery({ q: searchTerm || undefined })}
              >
                Buscar
              </Button>
              {selectFilters.map((filter) => (
                <Select
                  key={filter.key}
                  value={filter.value ?? "__all"}
                  onValueChange={(value) =>
                    updateQuery({
                      [filter.key]: value === "__all" ? undefined : value,
                    })
                  }
                >
                  <SelectTrigger className="w-full md:w-auto md:min-w-48">
                    <SelectValue placeholder={filter.placeholder} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__all">Todos</SelectItem>
                    {filter.options.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ))}
            </div>

            {exportUrl ? (
              <Button variant="outline" className="self-start lg:self-auto" asChild>
                <Link href={exportUrl} target="_blank">
                  <Download className="size-4" />
                  Exportar CSV
                </Link>
              </Button>
            ) : null}
          </div>
        </div>

        {data.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="Nenhum registro encontrado"
              description="Ajuste os filtros ou revise os parametros de busca para localizar dados."
            />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full border-separate border-spacing-0">
                <thead>
                  {table.getHeaderGroups().map((headerGroup) => (
                    <tr key={headerGroup.id}>
                      {headerGroup.headers.map((header, index) => {
                        const config = columnConfig[index];
                        const sortable = config?.sorter;
                        const nextOrder = sortable ? getNextSortOrder(config.key) : undefined;

                        return (
                          <th
                            key={header.id}
                            className={cn(
                              "border-b border-border/70 bg-muted/30 px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground md:px-6",
                              config?.headerClassName,
                            )}
                          >
                            {sortable ? (
                              <button
                                className="inline-flex items-center gap-2 transition-colors hover:text-foreground"
                                onClick={() =>
                                  updateQuery({
                                    sort: nextOrder ? config.key : undefined,
                                    order: nextOrder,
                                  })
                                }
                              >
                                {flexRender(header.column.columnDef.header, header.getContext())}
                                {renderSortIcon(config.key)}
                              </button>
                            ) : (
                              flexRender(header.column.columnDef.header, header.getContext())
                            )}
                          </th>
                        );
                      })}
                    </tr>
                  ))}
                </thead>
                <tbody>
                  {table.getRowModel().rows.map((row) => (
                    <tr
                      key={
                        typeof rowKey === "function"
                          ? rowKey(row.original)
                          : String(row.original[rowKey] ?? row.id)
                      }
                      className="bg-background/55 transition-colors hover:bg-accent/35"
                    >
                      {row.getVisibleCells().map((cell) => (
                        <td key={cell.id} className="border-b border-border/60 px-4 py-4 align-top md:px-6">
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col gap-4 border-t border-border/70 px-4 py-4 md:flex-row md:items-center md:justify-between md:px-6">
              <div className="text-sm text-muted-foreground">
                Exibindo pagina {page} de {pageCount} • {total} registros
              </div>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <Select
                  value={String(pageSize)}
                  onValueChange={(value) =>
                    updateQuery({
                      pageSize: value,
                      page: "1",
                    })
                  }
                >
                  <SelectTrigger className="min-w-36">
                    <SelectValue placeholder="Itens por pagina" />
                  </SelectTrigger>
                  <SelectContent>
                    {[10, 20, 50, 100].map((size) => (
                      <SelectItem key={size} value={String(size)}>
                        {size} por pagina
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => updateQuery({ page: String(Math.max(1, page - 1)) })}
                    disabled={page <= 1}
                  >
                    <ChevronLeft className="size-4" />
                    Anterior
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => updateQuery({ page: String(Math.min(pageCount, page + 1)) })}
                    disabled={page >= pageCount}
                  >
                    Proxima
                    <ChevronRight className="size-4" />
                  </Button>
                </div>
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
