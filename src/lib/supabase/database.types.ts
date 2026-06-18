// ----------------------------------------------------------------------------
// Database types for the Supabase typed client.
//
// This is a hand-authored equivalent of `supabase gen types typescript`.
// After you run the schema migration you can regenerate it with:
//   supabase gen types typescript --project-id <ref> --schema public > \
//     src/lib/supabase/database.types.ts
// ----------------------------------------------------------------------------

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          company_name: string | null;
          role: string | null;
          default_target_audience: string | null;
          default_state: string | null;
          outreach_signature: string | null;
          export_include_notes: boolean;
          created_at: string;
        };
        Insert: {
          id: string;
          full_name?: string | null;
          company_name?: string | null;
          role?: string | null;
          default_target_audience?: string | null;
          default_state?: string | null;
          outreach_signature?: string | null;
          export_include_notes?: boolean;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Insert"]>;
        Relationships: [];
      };
      lead_searches: {
        Row: {
          id: string;
          user_id: string;
          search_name: string;
          target_type: string | null;
          industry_keywords: string | null;
          location_city: string | null;
          location_state: string | null;
          location_zip: string | null;
          source_type: string;
          min_score: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          search_name: string;
          target_type?: string | null;
          industry_keywords?: string | null;
          location_city?: string | null;
          location_state?: string | null;
          location_zip?: string | null;
          source_type?: string;
          min_score?: number;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["lead_searches"]["Insert"]>;
        Relationships: [];
      };
      leads: {
        Row: {
          id: string;
          user_id: string;
          search_id: string | null;
          business_name: string;
          owner_name: string | null;
          title: string | null;
          website: string | null;
          email: string | null;
          phone: string | null;
          city: string | null;
          state: string | null;
          zip: string | null;
          industry: string | null;
          source_name: string | null;
          source_url: string | null;
          linkedin_url: string | null;
          facebook_url: string | null;
          instagram_url: string | null;
          lead_score: number;
          status: string;
          tags: string[];
          notes: string | null;
          outreach_note: string | null;
          opt_out: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          search_id?: string | null;
          business_name: string;
          owner_name?: string | null;
          title?: string | null;
          website?: string | null;
          email?: string | null;
          phone?: string | null;
          city?: string | null;
          state?: string | null;
          zip?: string | null;
          industry?: string | null;
          source_name?: string | null;
          source_url?: string | null;
          linkedin_url?: string | null;
          facebook_url?: string | null;
          instagram_url?: string | null;
          lead_score?: number;
          status?: string;
          tags?: string[];
          notes?: string | null;
          outreach_note?: string | null;
          opt_out?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["leads"]["Insert"]>;
        Relationships: [];
      };
      lead_lists: {
        Row: {
          id: string;
          user_id: string;
          list_name: string;
          description: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          list_name: string;
          description?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["lead_lists"]["Insert"]>;
        Relationships: [];
      };
      lead_list_items: {
        Row: {
          id: string;
          list_id: string;
          lead_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          list_id: string;
          lead_id: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["lead_list_items"]["Insert"]>;
        Relationships: [];
      };
      activity_log: {
        Row: {
          id: string;
          user_id: string;
          lead_id: string | null;
          action_type: string;
          action_note: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          lead_id?: string | null;
          action_type: string;
          action_note?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["activity_log"]["Insert"]>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
