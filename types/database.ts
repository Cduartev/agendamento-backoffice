import type {
  AdminRole,
  AppointmentStatus,
  BillingMode,
  BillingStatus,
  ChurnRiskLevel,
  SessionStatus,
} from "@/types/admin";

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

type Timestamp = string;

export interface Database {
  public: {
    Tables: {
      admin_profiles: {
        Row: {
          id: string;
          name: string;
          email: string;
          role: AdminRole;
          is_active: boolean;
          avatar_url: string | null;
          last_login_at: Timestamp | null;
          created_at: Timestamp;
          updated_at: Timestamp;
        };
        Insert: {
          id: string;
          name: string;
          email: string;
          role: AdminRole;
          is_active?: boolean;
          avatar_url?: string | null;
          last_login_at?: Timestamp | null;
          created_at?: Timestamp;
          updated_at?: Timestamp;
        };
        Update: Partial<Database["public"]["Tables"]["admin_profiles"]["Insert"]>;
      };
      admin_audit_logs: {
        Row: {
          id: string;
          admin_user_id: string | null;
          action: string;
          entity_type: string;
          entity_id: string | null;
          metadata: Json;
          ip: string | null;
          user_agent: string | null;
          created_at: Timestamp;
        };
        Insert: {
          id?: string;
          admin_user_id?: string | null;
          action: string;
          entity_type: string;
          entity_id?: string | null;
          metadata?: Json;
          ip?: string | null;
          user_agent?: string | null;
          created_at?: Timestamp;
        };
        Update: Partial<Database["public"]["Tables"]["admin_audit_logs"]["Insert"]>;
      };
      admin_internal_notes: {
        Row: {
          id: string;
          business_id: string | null;
          customer_id: string | null;
          payment_id: string | null;
          subscription_id: string | null;
          created_by: string | null;
          note: string;
          created_at: Timestamp;
        };
        Insert: {
          id?: string;
          business_id?: string | null;
          customer_id?: string | null;
          payment_id?: string | null;
          subscription_id?: string | null;
          created_by?: string | null;
          note: string;
          created_at?: Timestamp;
        };
        Update: Partial<Database["public"]["Tables"]["admin_internal_notes"]["Insert"]>;
      };
      admin_feature_flags: {
        Row: {
          id: string;
          key: string;
          value: Json;
          description: string | null;
          created_at: Timestamp;
          updated_at: Timestamp;
        };
        Insert: {
          id?: string;
          key: string;
          value?: Json;
          description?: string | null;
          created_at?: Timestamp;
          updated_at?: Timestamp;
        };
        Update: Partial<Database["public"]["Tables"]["admin_feature_flags"]["Insert"]>;
      };
      businesses: {
        Row: {
          id: string;
          name: string;
          slug: string;
          owner_user_id: string | null;
          phone: string | null;
          address: string | null;
          min_advance_minutes: number;
          timezone: string;
          logo_url: string | null;
          bio: string | null;
          instagram_url: string | null;
          location_url: string | null;
          custom_links: Json | null;
          billing_status: BillingStatus | null;
          billing_day: number | null;
          billing_mode: BillingMode | null;
          plan_id: string | null;
          next_due_at: Timestamp | null;
          grace_until: Timestamp | null;
          last_paid_at: Timestamp | null;
          created_at: Timestamp;
          updated_at: Timestamp | null;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          owner_user_id?: string | null;
          phone?: string | null;
          address?: string | null;
          min_advance_minutes?: number;
          timezone?: string;
          logo_url?: string | null;
          bio?: string | null;
          instagram_url?: string | null;
          location_url?: string | null;
          custom_links?: Json | null;
          billing_status?: BillingStatus | null;
          billing_day?: number | null;
          billing_mode?: BillingMode | null;
          plan_id?: string | null;
          next_due_at?: Timestamp | null;
          grace_until?: Timestamp | null;
          last_paid_at?: Timestamp | null;
          created_at?: Timestamp;
          updated_at?: Timestamp | null;
        };
        Update: Partial<Database["public"]["Tables"]["businesses"]["Insert"]>;
      };
      billing_plans: {
        Row: {
          id: string;
          name: string;
          slug: string | null;
          price_cents: number;
          features: Json | null;
          is_active: boolean | null;
          max_customers: number | null;
          max_professionals: number | null;
          max_appointments_per_month: number | null;
          created_at: Timestamp | null;
        };
        Insert: {
          id?: string;
          name: string;
          slug?: string | null;
          price_cents: number;
          features?: Json | null;
          is_active?: boolean | null;
          max_customers?: number | null;
          max_professionals?: number | null;
          max_appointments_per_month?: number | null;
          created_at?: Timestamp | null;
        };
        Update: Partial<Database["public"]["Tables"]["billing_plans"]["Insert"]>;
      };
      billing_payments: {
        Row: {
          id: string;
          company_id: string;
          gateway: string | null;
          gateway_payment_id: string | null;
          status: string | null;
          amount_cents: number;
          currency: string | null;
          payment_method: string | null;
          due_at: Timestamp | null;
          paid_at: Timestamp | null;
          billing_mode: BillingMode | null;
          subscription_preapproval_id: string | null;
          plan_id: string | null;
          created_at: Timestamp;
          updated_at: Timestamp;
        };
        Insert: {
          id?: string;
          company_id: string;
          gateway?: string | null;
          gateway_payment_id?: string | null;
          status?: string | null;
          amount_cents: number;
          currency?: string | null;
          payment_method?: string | null;
          due_at?: Timestamp | null;
          paid_at?: Timestamp | null;
          billing_mode?: BillingMode | null;
          subscription_preapproval_id?: string | null;
          plan_id?: string | null;
          created_at?: Timestamp;
          updated_at?: Timestamp;
        };
        Update: Partial<Database["public"]["Tables"]["billing_payments"]["Insert"]>;
      };
      billing_subscriptions: {
        Row: {
          id: string;
          company_id: string;
          gateway: string | null;
          preapproval_id: string;
          status: string | null;
          started_at: Timestamp | null;
          cancelled_at: Timestamp | null;
          cancel_at_period_end: boolean;
          cancel_requested_at: Timestamp | null;
          current_period_end_at: Timestamp | null;
          last_synced_at: Timestamp | null;
          cancel_reason: string | null;
          cancel_reason_details: string | null;
          raw_json: Json | null;
          created_at: Timestamp | null;
          updated_at: Timestamp | null;
        };
        Insert: {
          id?: string;
          company_id: string;
          gateway?: string | null;
          preapproval_id: string;
          status?: string | null;
          started_at?: Timestamp | null;
          cancelled_at?: Timestamp | null;
          cancel_at_period_end?: boolean;
          cancel_requested_at?: Timestamp | null;
          current_period_end_at?: Timestamp | null;
          last_synced_at?: Timestamp | null;
          cancel_reason?: string | null;
          cancel_reason_details?: string | null;
          raw_json?: Json | null;
          created_at?: Timestamp | null;
          updated_at?: Timestamp | null;
        };
        Update: Partial<Database["public"]["Tables"]["billing_subscriptions"]["Insert"]>;
      };
      billing_email_events: {
        Row: {
          id: string;
          company_id: string;
          event_type: string;
          event_key: string;
          recipient_email: string;
          payload: Json | null;
          status: string;
          sent_at: Timestamp | null;
          created_at: Timestamp;
        };
        Insert: {
          id?: string;
          company_id: string;
          event_type: string;
          event_key: string;
          recipient_email: string;
          payload?: Json | null;
          status?: string;
          sent_at?: Timestamp | null;
          created_at?: Timestamp;
        };
        Update: Partial<Database["public"]["Tables"]["billing_email_events"]["Insert"]>;
      };
      customers: {
        Row: {
          id: string;
          name: string;
          phone: string;
          email: string;
          birthday: string | null;
          created_at: Timestamp;
          updated_at: Timestamp;
        };
        Insert: {
          id?: string;
          name: string;
          phone: string;
          email: string;
          birthday?: string | null;
          created_at?: Timestamp;
          updated_at?: Timestamp;
        };
        Update: Partial<Database["public"]["Tables"]["customers"]["Insert"]>;
      };
      customer_businesses: {
        Row: {
          id: string;
          customer_id: string;
          business_id: string;
          first_visit_at: Timestamp;
          last_visit_at: Timestamp;
          visit_count: number;
          total_spent_cents: number;
        };
        Insert: {
          id?: string;
          customer_id: string;
          business_id: string;
          first_visit_at?: Timestamp;
          last_visit_at?: Timestamp;
          visit_count?: number;
          total_spent_cents?: number;
        };
        Update: Partial<Database["public"]["Tables"]["customer_businesses"]["Insert"]>;
      };
      professionals: {
        Row: {
          id: string;
          business_id: string;
          name: string;
          bio: string | null;
          photo_url: string | null;
          email: string | null;
          is_active: boolean | null;
          created_at: Timestamp;
          updated_at: Timestamp;
        };
        Insert: {
          id?: string;
          business_id: string;
          name: string;
          bio?: string | null;
          photo_url?: string | null;
          email?: string | null;
          is_active?: boolean | null;
          created_at?: Timestamp;
          updated_at?: Timestamp;
        };
        Update: Partial<Database["public"]["Tables"]["professionals"]["Insert"]>;
      };
      professional_availability: {
        Row: {
          id: string;
          professional_id: string;
          weekday: number;
          open_time: string;
          close_time: string;
          created_at: Timestamp | null;
        };
        Insert: {
          id?: string;
          professional_id: string;
          weekday: number;
          open_time: string;
          close_time: string;
          created_at?: Timestamp | null;
        };
        Update: Partial<Database["public"]["Tables"]["professional_availability"]["Insert"]>;
      };
      services: {
        Row: {
          id: string;
          business_id: string;
          name: string;
          duration_minutes: number;
          price_cents: number;
          is_active: boolean;
          created_at: Timestamp;
        };
        Insert: {
          id?: string;
          business_id: string;
          name: string;
          duration_minutes: number;
          price_cents?: number;
          is_active?: boolean;
          created_at?: Timestamp;
        };
        Update: Partial<Database["public"]["Tables"]["services"]["Insert"]>;
      };
      appointments: {
        Row: {
          id: string;
          business_id: string;
          customer_id: string | null;
          customer_name: string;
          customer_phone: string;
          customer_email: string;
          service_id: string | null;
          start_datetime: Timestamp;
          end_datetime: Timestamp;
          status: AppointmentStatus;
          denied_reason: string | null;
          email_sent_pending_at: Timestamp | null;
          email_sent_confirmed_at: Timestamp | null;
          email_sent_denied_at: Timestamp | null;
          email_sent_reminder_at: Timestamp | null;
          professional_id: string | null;
          created_at: Timestamp;
          updated_at: Timestamp;
        };
        Insert: {
          id?: string;
          business_id: string;
          customer_id?: string | null;
          customer_name: string;
          customer_phone: string;
          customer_email: string;
          service_id?: string | null;
          start_datetime: Timestamp;
          end_datetime: Timestamp;
          status?: AppointmentStatus;
          denied_reason?: string | null;
          email_sent_pending_at?: Timestamp | null;
          email_sent_confirmed_at?: Timestamp | null;
          email_sent_denied_at?: Timestamp | null;
          email_sent_reminder_at?: Timestamp | null;
          professional_id?: string | null;
          created_at?: Timestamp;
          updated_at?: Timestamp;
        };
        Update: Partial<Database["public"]["Tables"]["appointments"]["Insert"]>;
      };
      recurring_appointments: {
        Row: {
          id: string;
          customer_id: string;
          business_id: string;
          service_id: string;
          weekday: number;
          preferred_time: string;
          frequency: string;
          is_active: boolean;
          created_by: string;
          notes: string | null;
          created_at: Timestamp;
          updated_at: Timestamp;
        };
        Insert: {
          id?: string;
          customer_id: string;
          business_id: string;
          service_id: string;
          weekday: number;
          preferred_time: string;
          frequency?: string;
          is_active?: boolean;
          created_by?: string;
          notes?: string | null;
          created_at?: Timestamp;
          updated_at?: Timestamp;
        };
        Update: Partial<Database["public"]["Tables"]["recurring_appointments"]["Insert"]>;
      };
      sessions: {
        Row: {
          id: string;
          appointment_id: string;
          customer_id: string;
          status: SessionStatus;
          summary: string | null;
          started_at: Timestamp | null;
          closed_at: Timestamp | null;
          created_at: Timestamp;
          updated_at: Timestamp;
        };
        Insert: {
          id?: string;
          appointment_id: string;
          customer_id: string;
          status?: SessionStatus;
          summary?: string | null;
          started_at?: Timestamp | null;
          closed_at?: Timestamp | null;
          created_at?: Timestamp;
          updated_at?: Timestamp;
        };
        Update: Partial<Database["public"]["Tables"]["sessions"]["Insert"]>;
      };
      session_notes: {
        Row: {
          id: string;
          session_id: string;
          note_type: string;
          content: string;
          created_at: Timestamp;
          updated_at: Timestamp | null;
        };
        Insert: {
          id?: string;
          session_id: string;
          note_type: string;
          content: string;
          created_at?: Timestamp;
          updated_at?: Timestamp | null;
        };
        Update: Partial<Database["public"]["Tables"]["session_notes"]["Insert"]>;
      };
      anamnese_versions: {
        Row: {
          id: string;
          customer_id: string;
          business_id: string;
          version: number;
          data: Json;
          is_current: boolean;
          created_at: Timestamp;
          updated_at: Timestamp;
        };
        Insert: {
          id?: string;
          customer_id: string;
          business_id: string;
          version?: number;
          data?: Json;
          is_current?: boolean;
          created_at?: Timestamp;
          updated_at?: Timestamp;
        };
        Update: Partial<Database["public"]["Tables"]["anamnese_versions"]["Insert"]>;
      };
      webhook_events: {
        Row: {
          id: string;
          gateway: string;
          event_id: string;
          type: string | null;
          received_at: Timestamp | null;
          payload: Json | null;
        };
        Insert: {
          id?: string;
          gateway: string;
          event_id: string;
          type?: string | null;
          received_at?: Timestamp | null;
          payload?: Json | null;
        };
        Update: Partial<Database["public"]["Tables"]["webhook_events"]["Insert"]>;
      };
    };
    Views: {
      admin_appointments_summary_v: {
        Row: {
          appointment_id: string;
          business_id: string;
          business_name: string;
          business_slug: string;
          customer_id: string | null;
          customer_name: string;
          customer_phone: string;
          customer_email: string;
          professional_id: string | null;
          professional_name: string | null;
          service_names: string | null;
          start_datetime: Timestamp;
          end_datetime: Timestamp;
          status: AppointmentStatus;
          denied_reason: string | null;
          reminder_sent: boolean;
          created_at: Timestamp;
          session_id: string | null;
        };
      };
      admin_business_summary_v: {
        Row: {
          business_id: string;
          business_name: string;
          business_slug: string;
          phone: string | null;
          timezone: string;
          billing_status: BillingStatus | null;
          billing_mode: BillingMode | null;
          billing_day: number | null;
          next_due_at: Timestamp | null;
          grace_until: Timestamp | null;
          last_paid_at: Timestamp | null;
          plan_id: string | null;
          plan_name: string | null;
          plan_slug: string | null;
          plan_price_cents: number | null;
          max_customers: number | null;
          max_professionals: number | null;
          max_appointments_per_month: number | null;
          total_customers: number;
          total_professionals_active: number;
          total_services_active: number;
          appointments_this_month: number;
          appointments_30d: number;
          completed_appointments_30d: number;
          no_show_30d: number;
          active_recurring_count: number;
          sessions_open_count: number;
          total_revenue_received_cents: number;
          revenue_received_this_month_cents: number;
          revenue_pending_cents: number;
          revenue_overdue_cents: number;
          last_appointment_at: Timestamp | null;
          latest_subscription_status: string | null;
          cancel_at_period_end: boolean | null;
          cancel_requested_at: Timestamp | null;
          current_period_end_at: Timestamp | null;
          cancel_reason: string | null;
          cancel_reason_details: string | null;
          billing_email_processing_count: number;
          webhook_events_7d: number;
          created_at: Timestamp;
        };
      };
      admin_business_usage_v: {
        Row: {
          business_id: string;
          business_name: string;
          business_slug: string;
          appointments_30d: number;
          appointments_previous_30d: number;
          customers_30d: number;
          active_professionals: number;
          active_services: number;
          completed_appointments_30d: number;
          no_show_30d: number;
          usage_growth_ratio: number | null;
        };
      };
      admin_churn_risk_v: {
        Row: {
          business_id: string;
          business_name: string;
          billing_status: BillingStatus | null;
          risk_score: number;
          risk_level: ChurnRiskLevel;
          reasons: Json;
        };
      };
      admin_customer_summary_v: {
        Row: {
          customer_id: string;
          customer_name: string;
          phone: string;
          email: string;
          birthday: string | null;
          primary_business_id: string | null;
          primary_business_name: string | null;
          business_names: string | null;
          first_visit_at: Timestamp | null;
          last_visit_at: Timestamp | null;
          visit_count: number;
          total_spent_cents: number;
          total_appointments: number;
          total_sessions: number;
          has_active_recurring: boolean;
          created_at: Timestamp;
        };
      };
      admin_payments_summary_v: {
        Row: {
          payment_id: string;
          business_id: string;
          business_name: string;
          business_slug: string;
          gateway: string | null;
          gateway_payment_id: string | null;
          status: string | null;
          amount_cents: number;
          currency: string | null;
          payment_method: string | null;
          due_at: Timestamp | null;
          paid_at: Timestamp | null;
          billing_mode: BillingMode | null;
          plan_id: string | null;
          plan_name: string | null;
          plan_slug: string | null;
          created_at: Timestamp;
          is_overdue: boolean;
          days_overdue: number | null;
        };
      };
      admin_professional_summary_v: {
        Row: {
          professional_id: string;
          business_id: string;
          business_name: string;
          professional_name: string;
          email: string | null;
          is_active: boolean;
          appointments_this_month: number;
          completed_this_month: number;
          no_show_this_month: number;
          occupancy_rate: number | null;
          created_at: Timestamp;
        };
      };
      admin_service_summary_v: {
        Row: {
          service_id: string;
          business_id: string;
          business_name: string;
          service_name: string;
          duration_minutes: number;
          price_cents: number;
          is_active: boolean;
          total_appointments: number;
          revenue_generated_cents: number;
          created_at: Timestamp;
        };
      };
      admin_sessions_summary_v: {
        Row: {
          session_id: string;
          business_id: string;
          business_name: string;
          customer_id: string;
          customer_name: string;
          appointment_id: string;
          status: SessionStatus;
          started_at: Timestamp | null;
          closed_at: Timestamp | null;
          summary: string | null;
          notes_count: number;
          updated_at: Timestamp;
        };
      };
      admin_subscriptions_summary_v: {
        Row: {
          subscription_id: string;
          business_id: string;
          business_name: string;
          business_slug: string;
          gateway: string | null;
          preapproval_id: string;
          status: string | null;
          started_at: Timestamp | null;
          cancelled_at: Timestamp | null;
          cancel_at_period_end: boolean;
          cancel_requested_at: Timestamp | null;
          current_period_end_at: Timestamp | null;
          last_synced_at: Timestamp | null;
          cancel_reason: string | null;
          cancel_reason_details: string | null;
          plan_id: string | null;
          plan_name: string | null;
          raw_json: Json | null;
          created_at: Timestamp | null;
        };
      };
    };
    Functions: {
      admin_business_detail_metrics: {
        Args: { p_business_id: string };
        Returns: {
          business_id: string;
          total_customers: number;
          total_professionals_active: number;
          total_services_active: number;
          appointments_30d: number;
          completed_appointments_30d: number;
          no_show_30d: number;
          revenue_received_this_month_cents: number;
          revenue_overdue_cents: number;
          sessions_open_count: number;
          active_recurring_count: number;
          churn_risk_level: ChurnRiskLevel;
          churn_score: number;
        }[];
      };
      admin_business_growth: {
        Args: { p_start: string; p_end: string };
        Returns: {
          month_start: string;
          businesses_created: number;
          cumulative_businesses: number;
        }[];
      };
      admin_companies_at_risk: {
        Args: Record<PropertyKey, never>;
        Returns: {
          business_id: string;
          business_name: string;
          risk_level: ChurnRiskLevel;
          risk_score: number;
          reasons: Json;
        }[];
      };
      admin_dashboard_overview: {
        Args: Record<PropertyKey, never>;
        Returns: {
          total_businesses: number;
          active_businesses: number;
          trial_businesses: number;
          past_due_businesses: number;
          canceled_businesses: number;
          cancellation_requested_businesses: number;
          estimated_mrr_cents: number;
          revenue_received_this_month_cents: number;
          revenue_pending_cents: number;
          revenue_overdue_cents: number;
          total_customers: number;
          total_professionals_active: number;
          total_services_active: number;
          appointments_today: number;
          appointments_this_month: number;
          open_sessions: number;
          active_recurring: number;
        }[];
      };
      admin_plan_usage: {
        Args: { p_business_id: string };
        Returns: {
          business_id: string;
          plan_name: string | null;
          max_customers: number | null;
          max_professionals: number | null;
          max_appointments_per_month: number | null;
          total_customers: number;
          total_professionals_active: number;
          appointments_this_month: number;
          customers_usage_pct: number | null;
          professionals_usage_pct: number | null;
          appointments_usage_pct: number | null;
          is_over_customer_limit: boolean;
          is_over_professional_limit: boolean;
          is_over_appointment_limit: boolean;
        }[];
      };
      admin_revenue_by_month: {
        Args: { p_start: string; p_end: string };
        Returns: {
          month_start: string;
          received_cents: number;
          pending_cents: number;
          overdue_cents: number;
        }[];
      };
      admin_top_businesses_by_revenue: {
        Args: { p_limit?: number };
        Returns: {
          business_id: string;
          business_name: string;
          revenue_received_this_month_cents: number;
          total_revenue_received_cents: number;
        }[];
      };
      admin_top_businesses_by_usage: {
        Args: { p_limit?: number };
        Returns: {
          business_id: string;
          business_name: string;
          appointments_30d: number;
          customers_30d: number;
          active_professionals: number;
          usage_growth_ratio: number | null;
        }[];
      };
    };
  };
}
