export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string;
          phone: string | null;
          avatar_url: string | null;
          role: "super_admin" | "owner" | "admin" | "agent";
          is_active: boolean;
          organization_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          email: string;
          full_name: string;
          phone?: string | null;
          avatar_url?: string | null;
          role?: "super_admin" | "owner" | "admin" | "agent";
          is_active?: boolean;
          organization_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          full_name?: string;
          phone?: string | null;
          avatar_url?: string | null;
          role?: "super_admin" | "owner" | "admin" | "agent";
          is_active?: boolean;
          organization_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      agents: {
        Row: {
          id: string;
          profile_id: string;
          specializations: string[];
          territories: string[];
          max_leads: number;
          current_lead_count: number;
          is_available: boolean;
          organization_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          profile_id: string;
          specializations?: string[];
          territories?: string[];
          max_leads?: number;
          current_lead_count?: number;
          is_available?: boolean;
          organization_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          profile_id?: string;
          specializations?: string[];
          territories?: string[];
          max_leads?: number;
          current_lead_count?: number;
          is_available?: boolean;
          organization_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      leads: {
        Row: {
          id: string;
          name: string;
          email: string | null;
          phone: string;
          source:
            | "referral"
            | "website"
            | "walk-in"
            | "social_media"
            | "property_portal"
            | "newspaper"
            | "other";
          property_type: "rent" | "buy" | "commercial";
          budget_min: number | null;
          budget_max: number | null;
          preferred_location: string | null;
          property_size: string | null;
          timeline: string | null;
          stage:
            | "new"
            | "contacted"
            | "site_visit_scheduled"
            | "site_visit_done"
            | "negotiation"
            | "booking"
            | "converted"
            | "lost";
          notes: string | null;
          tags: string[];
          metadata: Record<string, unknown> | null;
          assigned_agent_id: string | null;
          created_by: string | null;
          organization_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          email?: string | null;
          phone: string;
          source:
            | "referral"
            | "website"
            | "walk-in"
            | "social_media"
            | "property_portal"
            | "newspaper"
            | "other";
          property_type: "rent" | "buy" | "commercial";
          budget_min?: number | null;
          budget_max?: number | null;
          preferred_location?: string | null;
          property_size?: string | null;
          timeline?: string | null;
          stage?:
            | "new"
            | "contacted"
            | "site_visit_scheduled"
            | "site_visit_done"
            | "negotiation"
            | "booking"
            | "converted"
            | "lost";
          notes?: string | null;
          tags?: string[];
          metadata?: Record<string, unknown> | null;
          assigned_agent_id?: string | null;
          created_by?: string | null;
          organization_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          email?: string | null;
          phone?: string;
          source?:
            | "referral"
            | "website"
            | "walk-in"
            | "social_media"
            | "property_portal"
            | "newspaper"
            | "other";
          property_type?: "rent" | "buy" | "commercial";
          budget_min?: number | null;
          budget_max?: number | null;
          preferred_location?: string | null;
          property_size?: string | null;
          timeline?: string | null;
          stage?:
            | "new"
            | "contacted"
            | "site_visit_scheduled"
            | "site_visit_done"
            | "negotiation"
            | "booking"
            | "converted"
            | "lost";
          notes?: string | null;
          tags?: string[];
          metadata?: Record<string, unknown> | null;
          assigned_agent_id?: string | null;
          created_by?: string | null;
          organization_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      lead_assignments: {
        Row: {
          id: string;
          lead_id: string;
          agent_id: string;
          assigned_by: string | null;
          assignment_type: "auto" | "manual";
          is_active: boolean;
          organization_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          lead_id: string;
          agent_id: string;
          assigned_by?: string | null;
          assignment_type?: "auto" | "manual";
          is_active?: boolean;
          organization_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          lead_id?: string;
          agent_id?: string;
          assigned_by?: string | null;
          assignment_type?: "auto" | "manual";
          is_active?: boolean;
          organization_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      lead_stage_history: {
        Row: {
          id: string;
          lead_id: string;
          from_stage: string | null;
          to_stage: string;
          changed_by: string | null;
          notes: string | null;
          organization_id: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          lead_id: string;
          from_stage?: string | null;
          to_stage: string;
          changed_by?: string | null;
          notes?: string | null;
          organization_id?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          lead_id?: string;
          from_stage?: string | null;
          to_stage?: string;
          changed_by?: string | null;
          notes?: string | null;
          organization_id?: string | null;
          created_at?: string;
        };
      };
      follow_up_reminders: {
        Row: {
          id: string;
          lead_id: string;
          agent_id: string;
          reminder_date: string;
          reminder_type: string;
          message: string | null;
          is_completed: boolean;
          organization_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          lead_id: string;
          agent_id: string;
          reminder_date: string;
          reminder_type: string;
          message?: string | null;
          is_completed?: boolean;
          organization_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          lead_id?: string;
          agent_id?: string;
          reminder_date?: string;
          reminder_type?: string;
          message?: string | null;
          is_completed?: boolean;
          organization_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      notification_log: {
        Row: {
          id: string;
          recipient_id: string;
          type: string;
          title: string;
          message: string;
          is_read: boolean;
          metadata: Record<string, unknown> | null;
          organization_id: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          recipient_id: string;
          type: string;
          title: string;
          message: string;
          is_read?: boolean;
          metadata?: Record<string, unknown> | null;
          organization_id?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          recipient_id?: string;
          type?: string;
          title?: string;
          message?: string;
          is_read?: boolean;
          metadata?: Record<string, unknown> | null;
          organization_id?: string | null;
          created_at?: string;
        };
      };
      properties: {
        Row: {
          id: string;
          title: string;
          description: string | null;
          address: string;
          city: string;
          state: string | null;
          pincode: string | null;
          property_type: "apartment" | "villa" | "plot" | "office" | "shop" | "warehouse" | "penthouse" | "farmhouse" | "other";
          listing_type: "rent" | "sale";
          price: number;
          area_sqft: number | null;
          bedrooms: number | null;
          bathrooms: number | null;
          furnishing: "furnished" | "semi-furnished" | "unfurnished" | null;
          amenities: string[];
          images: string[];
          status: "available" | "under_negotiation" | "sold" | "rented" | "inactive";
          owner_name: string | null;
          owner_phone: string | null;
          owner_email: string | null;
          listed_by: string | null;
          organization_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          description?: string | null;
          address: string;
          city: string;
          state?: string | null;
          pincode?: string | null;
          property_type: "apartment" | "villa" | "plot" | "office" | "shop" | "warehouse" | "penthouse" | "farmhouse" | "other";
          listing_type: "rent" | "sale";
          price?: number;
          area_sqft?: number | null;
          bedrooms?: number | null;
          bathrooms?: number | null;
          furnishing?: "furnished" | "semi-furnished" | "unfurnished" | null;
          amenities?: string[];
          images?: string[];
          status?: "available" | "under_negotiation" | "sold" | "rented" | "inactive";
          owner_name?: string | null;
          owner_phone?: string | null;
          owner_email?: string | null;
          listed_by?: string | null;
          organization_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          description?: string | null;
          address?: string;
          city?: string;
          state?: string | null;
          pincode?: string | null;
          property_type?: "apartment" | "villa" | "plot" | "office" | "shop" | "warehouse" | "penthouse" | "farmhouse" | "other";
          listing_type?: "rent" | "sale";
          price?: number;
          area_sqft?: number | null;
          bedrooms?: number | null;
          bathrooms?: number | null;
          furnishing?: "furnished" | "semi-furnished" | "unfurnished" | null;
          amenities?: string[];
          images?: string[];
          status?: "available" | "under_negotiation" | "sold" | "rented" | "inactive";
          owner_name?: string | null;
          owner_phone?: string | null;
          owner_email?: string | null;
          listed_by?: string | null;
          organization_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      documents: {
        Row: {
          id: string;
          lead_id: string | null;
          property_id: string | null;
          name: string;
          file_url: string;
          file_type: string | null;
          file_size: number | null;
          category: "id_proof" | "address_proof" | "agreement" | "receipt" | "brochure" | "photo" | "floor_plan" | "legal" | "other";
          uploaded_by: string | null;
          organization_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          lead_id?: string | null;
          property_id?: string | null;
          name: string;
          file_url: string;
          file_type?: string | null;
          file_size?: number | null;
          category?: "id_proof" | "address_proof" | "agreement" | "receipt" | "brochure" | "photo" | "floor_plan" | "legal" | "other";
          uploaded_by?: string | null;
          organization_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          lead_id?: string | null;
          property_id?: string | null;
          name?: string;
          file_url?: string;
          file_type?: string | null;
          file_size?: number | null;
          category?: "id_proof" | "address_proof" | "agreement" | "receipt" | "brochure" | "photo" | "floor_plan" | "legal" | "other";
          uploaded_by?: string | null;
          organization_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      commissions: {
        Row: {
          id: string;
          lead_id: string;
          agent_id: string;
          property_id: string | null;
          deal_value: number;
          commission_rate: number;
          commission_amount: number;
          status: "pending" | "approved" | "paid" | "cancelled";
          paid_date: string | null;
          payment_reference: string | null;
          notes: string | null;
          created_by: string | null;
          organization_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          lead_id: string;
          agent_id: string;
          property_id?: string | null;
          deal_value: number;
          commission_rate: number;
          commission_amount: number;
          status?: "pending" | "approved" | "paid" | "cancelled";
          paid_date?: string | null;
          payment_reference?: string | null;
          notes?: string | null;
          created_by?: string | null;
          organization_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          lead_id?: string;
          agent_id?: string;
          property_id?: string | null;
          deal_value?: number;
          commission_rate?: number;
          commission_amount?: number;
          status?: "pending" | "approved" | "paid" | "cancelled";
          paid_date?: string | null;
          payment_reference?: string | null;
          notes?: string | null;
          created_by?: string | null;
          organization_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      messages: {
        Row: {
          id: string;
          lead_id: string;
          agent_id: string | null;
          channel: "whatsapp" | "sms" | "email";
          direction: "inbound" | "outbound";
          content: string;
          status: "pending" | "sent" | "delivered" | "read" | "failed";
          external_id: string | null;
          template_name: string | null;
          metadata: Record<string, unknown>;
          organization_id: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          lead_id: string;
          agent_id?: string | null;
          channel: "whatsapp" | "sms" | "email";
          direction: "inbound" | "outbound";
          content: string;
          status?: "pending" | "sent" | "delivered" | "read" | "failed";
          external_id?: string | null;
          template_name?: string | null;
          metadata?: Record<string, unknown>;
          organization_id?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          lead_id?: string;
          agent_id?: string | null;
          channel?: "whatsapp" | "sms" | "email";
          direction?: "inbound" | "outbound";
          content?: string;
          status?: "pending" | "sent" | "delivered" | "read" | "failed";
          external_id?: string | null;
          template_name?: string | null;
          metadata?: Record<string, unknown>;
          organization_id?: string | null;
          created_at?: string;
        };
      };
      message_templates: {
        Row: {
          id: string;
          name: string;
          channel: "whatsapp" | "sms" | "email";
          content: string;
          variables: string[];
          is_active: boolean;
          created_by: string | null;
          organization_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          channel: "whatsapp" | "sms" | "email";
          content: string;
          variables?: string[];
          is_active?: boolean;
          created_by?: string | null;
          organization_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          channel?: "whatsapp" | "sms" | "email";
          content?: string;
          variables?: string[];
          is_active?: boolean;
          created_by?: string | null;
          organization_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      organizations: {
        Row: {
          id: string;
          name: string;
          slug: string;
          logo_url: string | null;
          brand_primary: string | null;
          brand_secondary: string | null;
          owner_id: string | null;
          is_active: boolean;
          metadata: Record<string, unknown>;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          logo_url?: string | null;
          brand_primary?: string | null;
          brand_secondary?: string | null;
          owner_id?: string | null;
          is_active?: boolean;
          metadata?: Record<string, unknown>;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string;
          logo_url?: string | null;
          brand_primary?: string | null;
          brand_secondary?: string | null;
          owner_id?: string | null;
          is_active?: boolean;
          metadata?: Record<string, unknown>;
          created_at?: string;
          updated_at?: string;
        };
      };
      organization_members: {
        Row: {
          id: string;
          organization_id: string;
          profile_id: string;
          role: "owner" | "admin" | "agent";
          invited_by: string | null;
          joined_at: string;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          organization_id: string;
          profile_id: string;
          role?: "owner" | "admin" | "agent";
          invited_by?: string | null;
          joined_at?: string;
          is_active?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          organization_id?: string;
          profile_id?: string;
          role?: "owner" | "admin" | "agent";
          invited_by?: string | null;
          joined_at?: string;
          is_active?: boolean;
          created_at?: string;
        };
      };
      organization_invitations: {
        Row: {
          id: string;
          organization_id: string;
          email: string;
          role: "admin" | "agent";
          token: string;
          invited_by: string;
          expires_at: string;
          accepted_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          organization_id: string;
          email: string;
          role?: "admin" | "agent";
          token: string;
          invited_by: string;
          expires_at: string;
          accepted_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          organization_id?: string;
          email?: string;
          role?: "admin" | "agent";
          token?: string;
          invited_by?: string;
          expires_at?: string;
          accepted_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      subscription_plans: {
        Row: {
          id: string;
          name: string;
          slug: "free" | "pro" | "enterprise";
          price_monthly: number;
          price_yearly: number;
          max_agents: number;
          max_leads: number;
          max_storage_mb: number;
          features: Record<string, unknown>;
          razorpay_plan_id_monthly: string | null;
          razorpay_plan_id_yearly: string | null;
          is_active: boolean;
          display_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: "free" | "pro" | "enterprise";
          price_monthly: number;
          price_yearly: number;
          max_agents: number;
          max_leads: number;
          max_storage_mb: number;
          features?: Record<string, unknown>;
          razorpay_plan_id_monthly?: string | null;
          razorpay_plan_id_yearly?: string | null;
          is_active?: boolean;
          display_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: "free" | "pro" | "enterprise";
          price_monthly?: number;
          price_yearly?: number;
          max_agents?: number;
          max_leads?: number;
          max_storage_mb?: number;
          features?: Record<string, unknown>;
          razorpay_plan_id_monthly?: string | null;
          razorpay_plan_id_yearly?: string | null;
          is_active?: boolean;
          display_order?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      subscriptions: {
        Row: {
          id: string;
          organization_id: string;
          plan_id: string;
          status: "trialing" | "active" | "past_due" | "cancelled" | "expired";
          billing_cycle: "monthly" | "yearly" | null;
          razorpay_subscription_id: string | null;
          razorpay_customer_id: string | null;
          current_period_start: string | null;
          current_period_end: string | null;
          trial_ends_at: string | null;
          cancelled_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          organization_id: string;
          plan_id: string;
          status?: "trialing" | "active" | "past_due" | "cancelled" | "expired";
          billing_cycle?: "monthly" | "yearly" | null;
          razorpay_subscription_id?: string | null;
          razorpay_customer_id?: string | null;
          current_period_start?: string | null;
          current_period_end?: string | null;
          trial_ends_at?: string | null;
          cancelled_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          organization_id?: string;
          plan_id?: string;
          status?: "trialing" | "active" | "past_due" | "cancelled" | "expired";
          billing_cycle?: "monthly" | "yearly" | null;
          razorpay_subscription_id?: string | null;
          razorpay_customer_id?: string | null;
          current_period_start?: string | null;
          current_period_end?: string | null;
          trial_ends_at?: string | null;
          cancelled_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
  };
};
