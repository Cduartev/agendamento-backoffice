"use client";

import { useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { ColumnsType, TablePaginationConfig } from "antd/es/table";
import { Button, Card, Input, Select, Space, Table } from "antd";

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

type EntityTableProps<T extends object> = {
  rowKey: keyof T | ((record: T) => string);
  columns: ColumnsType<T>;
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
  columns,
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

  const pagination = useMemo<TablePaginationConfig>(
    () => ({
      current: page,
      pageSize,
      total,
      showSizeChanger: true,
      pageSizeOptions: [10, 20, 50, 100],
      showTotal: (count) => `${count} registros`,
    }),
    [page, pageSize, total],
  );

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

    router.push(`${pathname}?${params.toString()}`);
  };

  return (
    <Card className="!rounded-[24px] !border-border/80 !bg-card/85 !shadow-sm" bodyStyle={{ padding: 0 }}>
      <div className="border-b border-border/70 px-5 py-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <Space wrap>
            <Input.Search
              allowClear
              defaultValue={searchValue}
              onSearch={(value) => updateQuery({ q: value || undefined })}
              placeholder={searchPlaceholder}
              style={{ width: 300 }}
            />
            {selectFilters.map((filter) => (
              <Select
                key={filter.key}
                allowClear
                defaultValue={filter.value}
                onChange={(value) => updateQuery({ [filter.key]: value })}
                options={filter.options}
                placeholder={filter.placeholder}
                style={{ minWidth: 180 }}
              />
            ))}
          </Space>
          {exportUrl ? (
            <Button href={exportUrl} target="_blank">
              Exportar CSV
            </Button>
          ) : null}
        </div>
      </div>
      <Table<T>
        columns={columns}
        dataSource={data}
        pagination={pagination}
        rowKey={rowKey}
        scroll={{ x: 1080 }}
        onChange={(nextPagination, _, sorter) => {
          const nextSort = Array.isArray(sorter) ? sorter[0] : sorter;
          updateQuery({
            page: String(nextPagination.current ?? 1),
            pageSize: String(nextPagination.pageSize ?? 20),
            sort: typeof nextSort?.field === "string" ? nextSort.field : undefined,
            order:
              nextSort?.order === "ascend"
                ? "asc"
                : nextSort?.order === "descend"
                  ? "desc"
                  : undefined,
          });
        }}
      />
    </Card>
  );
}
