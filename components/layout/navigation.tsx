import type { LucideIcon } from "lucide-react";
import {
  Building2,
  CalendarClock,
  CalendarRange,
  ClipboardList,
  CreditCard,
  FileSearch,
  Gauge,
  IdCard,
  Layers3,
  Mail,
  ReceiptText,
  ShieldCheck,
  Stethoscope,
  UserRound,
  Users,
  Wallet,
  Waves,
} from "lucide-react";

export type NavigationItem = {
  path: string;
  name: string;
  icon: LucideIcon;
  section: string;
  description: string;
  keywords?: string[];
};

export const navigationSections = {
  Overview: {
    label: "Visao geral",
    description: "KPI, saude da base e alertas executivos.",
  },
  Operacao: {
    label: "Operacao",
    description: "Empresas, clientes, agenda e atendimento.",
  },
  Receita: {
    label: "Financeiro",
    description: "Planos, cobrancas, assinaturas e eventos.",
  },
  Governanca: {
    label: "Governanca",
    description: "Admins, auditoria e configuracoes internas.",
  },
} as const;

export const navigationItems: NavigationItem[] = [
  {
    path: "/dashboard",
    name: "Dashboard",
    icon: Gauge,
    section: "Overview",
    description: "Resumo executivo da plataforma.",
    keywords: ["resumo", "kpi", "metricas", "overview"],
  },
  {
    path: "/businesses",
    name: "Empresas",
    icon: Building2,
    section: "Operacao",
    description: "Gestao global das contas e operacao.",
    keywords: ["negocios", "tenants", "contas"],
  },
  {
    path: "/customers",
    name: "Clientes",
    icon: UserRound,
    section: "Operacao",
    description: "Historico, gasto e relacao com empresas.",
    keywords: ["usuarios", "pacientes", "consumidores"],
  },
  {
    path: "/professionals",
    name: "Profissionais",
    icon: Users,
    section: "Operacao",
    description: "Equipe ativa, agenda e ocupacao.",
    keywords: ["staff", "colaboradores", "terapeutas"],
  },
  {
    path: "/services",
    name: "Servicos",
    icon: Stethoscope,
    section: "Operacao",
    description: "Catalogo, precos e uso por empresa.",
    keywords: ["procedimentos", "ofertas"],
  },
  {
    path: "/appointments",
    name: "Agendamentos",
    icon: CalendarClock,
    section: "Operacao",
    description: "Agenda global, status e remarcacoes.",
    keywords: ["agenda", "bookings"],
  },
  {
    path: "/recurring-appointments",
    name: "Recorrencias",
    icon: CalendarRange,
    section: "Operacao",
    description: "Rotinas recorrentes e frequencias.",
    keywords: ["recorrentes", "periodicos"],
  },
  {
    path: "/sessions",
    name: "Sessoes",
    icon: ClipboardList,
    section: "Operacao",
    description: "Atendimentos abertos, fechados e notas.",
    keywords: ["atendimentos", "prontuario"],
  },
  {
    path: "/anamnese",
    name: "Anamnese",
    icon: FileSearch,
    section: "Operacao",
    description: "Versoes, diff e historico clinico.",
    keywords: ["formularios", "historico", "json"],
  },
  {
    path: "/plans",
    name: "Planos",
    icon: Layers3,
    section: "Receita",
    description: "Planos ativos, limites e adocao.",
    keywords: ["pricing", "pacotes"],
  },
  {
    path: "/payments",
    name: "Pagamentos",
    icon: Wallet,
    section: "Receita",
    description: "Recebimentos, pendencias e vencimentos.",
    keywords: ["financeiro", "cobranca", "billing"],
  },
  {
    path: "/subscriptions",
    name: "Assinaturas",
    icon: CreditCard,
    section: "Receita",
    description: "Status da recorrencia e cancelamentos.",
    keywords: ["subscriptions", "preapproval"],
  },
  {
    path: "/billing-email-events",
    name: "Billing E-mails",
    icon: Mail,
    section: "Receita",
    description: "Fila e historico de comunicacoes financeiras.",
    keywords: ["emails", "comunicacao"],
  },
  {
    path: "/webhook-events",
    name: "Webhooks",
    icon: Waves,
    section: "Receita",
    description: "Eventos externos dos gateways e integracoes.",
    keywords: ["eventos", "gateways", "integracoes"],
  },
  {
    path: "/audit-logs",
    name: "Auditoria",
    icon: ReceiptText,
    section: "Governanca",
    description: "Rastro de acoes administrativas.",
    keywords: ["logs", "audit", "historico"],
  },
  {
    path: "/admins",
    name: "Administradores",
    icon: IdCard,
    section: "Governanca",
    description: "Usuarios internos, roles e acessos.",
    keywords: ["admins", "equipe interna", "permissoes"],
  },
  {
    path: "/settings",
    name: "Configuracoes",
    icon: ShieldCheck,
    section: "Governanca",
    description: "Preferencias, seguranca e parametros.",
    keywords: ["settings", "seguranca"],
  },
];

export const navigationByPath = new Map(navigationItems.map((item) => [item.path, item]));
