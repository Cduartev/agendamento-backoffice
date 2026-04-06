export type SortDirection = "asc" | "desc";

export type PaginationInput = {
  page: number;
  pageSize: number;
};

export type PaginatedResult<T> = {
  data: T[];
  count: number;
  page: number;
  pageSize: number;
};

export type SelectOption = {
  label: string;
  value: string;
};
