import { NextResponse } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { requireAdmin } from "@/server/services/admin-context";
import type { Database } from "@/types/database";

type SearchBusiness = Pick<
  Database["public"]["Views"]["admin_business_summary_v"]["Row"],
  "business_id" | "business_name" | "business_slug"
>;
type SearchCustomer = Pick<
  Database["public"]["Views"]["admin_customer_summary_v"]["Row"],
  "customer_id" | "customer_name" | "email" | "phone"
>;
type SearchProfessional = Pick<
  Database["public"]["Views"]["admin_professional_summary_v"]["Row"],
  "professional_id" | "professional_name" | "business_name"
>;
type SearchService = Pick<
  Database["public"]["Views"]["admin_service_summary_v"]["Row"],
  "service_id" | "service_name" | "business_name"
>;
type SearchPayment = Pick<
  Database["public"]["Views"]["admin_payments_summary_v"]["Row"],
  "payment_id" | "business_name" | "gateway_payment_id" | "amount_cents"
>;
type SearchSubscription = Pick<
  Database["public"]["Views"]["admin_subscriptions_summary_v"]["Row"],
  "subscription_id" | "business_name" | "preapproval_id" | "status"
>;

export async function GET(request: Request) {
  await requireAdmin();

  const url = new URL(request.url);
  const q = url.searchParams.get("q")?.trim();

  if (!q || q.length < 2) {
    return NextResponse.json({ items: [] });
  }

  const admin = createAdminSupabaseClient();
  const pattern = `%${q.replaceAll(",", " ")}%`;

  const [
    businesses,
    customers,
    professionals,
    services,
    payments,
    subscriptions,
  ] = await Promise.all([
    admin
      .from("admin_business_summary_v")
      .select("business_id, business_name, business_slug")
      .or(`business_name.ilike.${pattern},business_slug.ilike.${pattern}`)
      .limit(4),
    admin
      .from("admin_customer_summary_v")
      .select("customer_id, customer_name, email, phone")
      .or(`customer_name.ilike.${pattern},email.ilike.${pattern},phone.ilike.${pattern}`)
      .limit(4),
    admin
      .from("admin_professional_summary_v")
      .select("professional_id, professional_name, business_name")
      .or(`professional_name.ilike.${pattern},email.ilike.${pattern}`)
      .limit(4),
    admin
      .from("admin_service_summary_v")
      .select("service_id, service_name, business_name")
      .or(`service_name.ilike.${pattern},business_name.ilike.${pattern}`)
      .limit(4),
    admin
      .from("admin_payments_summary_v")
      .select("payment_id, business_name, gateway_payment_id, amount_cents")
      .or(`business_name.ilike.${pattern},gateway_payment_id.ilike.${pattern}`)
      .limit(4),
    admin
      .from("admin_subscriptions_summary_v")
      .select("subscription_id, business_name, preapproval_id, status")
      .or(`business_name.ilike.${pattern},preapproval_id.ilike.${pattern}`)
      .limit(4),
  ]);

  const businessItems = (businesses.data ?? []) as SearchBusiness[];
  const customerItems = (customers.data ?? []) as SearchCustomer[];
  const professionalItems = (professionals.data ?? []) as SearchProfessional[];
  const serviceItems = (services.data ?? []) as SearchService[];
  const paymentItems = (payments.data ?? []) as SearchPayment[];
  const subscriptionItems = (subscriptions.data ?? []) as SearchSubscription[];

  const items = [
    ...businessItems.map((item) => ({
      id: item.business_id,
      type: "Empresa",
      title: item.business_name,
      subtitle: item.business_slug,
      href: `/businesses/${item.business_id}`,
    })),
    ...customerItems.map((item) => ({
      id: item.customer_id,
      type: "Cliente",
      title: item.customer_name,
      subtitle: item.email ?? item.phone,
      href: `/customers/${item.customer_id}`,
    })),
    ...professionalItems.map((item) => ({
      id: item.professional_id,
      type: "Profissional",
      title: item.professional_name,
      subtitle: item.business_name,
      href: `/professionals/${item.professional_id}`,
    })),
    ...serviceItems.map((item) => ({
      id: item.service_id,
      type: "Serviço",
      title: item.service_name,
      subtitle: item.business_name,
      href: `/services`,
    })),
    ...paymentItems.map((item) => ({
      id: item.payment_id,
      type: "Pagamento",
      title: item.business_name,
      subtitle: `${item.gateway_payment_id ?? "Sem gateway id"} • ${item.amount_cents}`,
      href: `/payments`,
    })),
    ...subscriptionItems.map((item) => ({
      id: item.subscription_id,
      type: "Assinatura",
      title: item.business_name,
      subtitle: `${item.preapproval_id} • ${item.status ?? "—"}`,
      href: `/subscriptions`,
    })),
  ];

  return NextResponse.json({ items });
}
