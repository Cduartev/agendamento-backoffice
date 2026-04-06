import type { ReactNode } from "react";
import {
  AppstoreOutlined,
  AuditOutlined,
  CalendarOutlined,
  CreditCardOutlined,
  DashboardOutlined,
  DollarOutlined,
  FileSearchOutlined,
  IdcardOutlined,
  MailOutlined,
  ReadOutlined,
  SettingOutlined,
  ShopOutlined,
  SolutionOutlined,
  TeamOutlined,
  UserOutlined,
} from "@ant-design/icons";

export type NavigationItem = {
  path: string;
  name: string;
  icon?: ReactNode;
  children?: NavigationItem[];
};

export const navigationItems: NavigationItem[] = [
  { path: "/dashboard", name: "Dashboard", icon: <DashboardOutlined /> },
  { path: "/businesses", name: "Empresas", icon: <ShopOutlined /> },
  { path: "/plans", name: "Planos", icon: <AppstoreOutlined /> },
  { path: "/payments", name: "Pagamentos", icon: <DollarOutlined /> },
  { path: "/subscriptions", name: "Assinaturas", icon: <CreditCardOutlined /> },
  { path: "/customers", name: "Clientes", icon: <UserOutlined /> },
  { path: "/professionals", name: "Profissionais", icon: <TeamOutlined /> },
  { path: "/services", name: "Serviços", icon: <SolutionOutlined /> },
  { path: "/appointments", name: "Agendamentos", icon: <CalendarOutlined /> },
  { path: "/recurring-appointments", name: "Recorrências", icon: <CalendarOutlined /> },
  { path: "/sessions", name: "Sessões", icon: <ReadOutlined /> },
  { path: "/anamnese", name: "Anamnese", icon: <FileSearchOutlined /> },
  { path: "/billing-email-events", name: "Billing E-mails", icon: <MailOutlined /> },
  { path: "/webhook-events", name: "Webhooks", icon: <AuditOutlined /> },
  { path: "/admins", name: "Admins", icon: <IdcardOutlined /> },
  { path: "/audit-logs", name: "Audit Logs", icon: <AuditOutlined /> },
  { path: "/settings", name: "Configurações", icon: <SettingOutlined /> },
];
