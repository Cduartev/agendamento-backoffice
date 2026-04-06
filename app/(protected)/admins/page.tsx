import { PageShell } from "@/components/layout/page-shell";
import { AdminsTable } from "@/features/admins/components/admins-table";
import { getAdminsPage } from "@/server/queries/admins";
import { requireAdmin } from "@/server/services/admin-context";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function AdminsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  await requireAdmin(["SUPER_ADMIN"]);
  const params = await searchParams;
  const data = await getAdminsPage({
    page: typeof params.page === "string" ? params.page : undefined,
    pageSize: typeof params.pageSize === "string" ? params.pageSize : undefined,
    q: typeof params.q === "string" ? params.q : undefined,
    role: typeof params.role === "string" ? params.role : undefined,
    is_active: typeof params.is_active === "string" ? params.is_active : undefined,
    sort: typeof params.sort === "string" ? params.sort : undefined,
    order: typeof params.order === "string" ? params.order : undefined,
  });

  return (
      <PageShell
        title="Admins"
        subtitle="Gestao administrativa da operacao Nexos com roles, status e ultimo login."
      >
      <AdminsTable
        rows={data.data}
        count={data.count}
        page={data.page}
        pageSize={data.pageSize}
        searchValue={typeof params.q === "string" ? params.q : undefined}
        role={typeof params.role === "string" ? params.role : undefined}
        isActive={typeof params.is_active === "string" ? params.is_active : undefined}
      />
    </PageShell>
  );
}
