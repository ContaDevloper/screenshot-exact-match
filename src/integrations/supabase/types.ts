export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      orders: {
        Row: {
          amount_cents: number
          created_at: string
          id: string
          mp_payment_id: string | null
          paid_at: string | null
          product_id: string
          qr_code: string | null
          qr_code_base64: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          created_at?: string
          id?: string
          mp_payment_id?: string | null
          paid_at?: string | null
          product_id: string
          qr_code?: string | null
          qr_code_base64?: string | null
          status?: string
          user_id: string
        }
        Update: {
          amount_cents?: number
          created_at?: string
          id?: string
          mp_payment_id?: string | null
          paid_at?: string | null
          product_id?: string
          qr_code?: string | null
          qr_code_base64?: string | null
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          active: boolean
          category: string
          cover_url: string | null
          created_at: string
          description: string
          featured: boolean
          features: string[]
          file_path: string | null
          gallery: string[]
          game_pass_id: string | null
          id: string
          name: string
          price_cents: number
          price_robux: number | null
          seller_id: string | null
          short_description: string
          slug: string
          youtube_id: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          category?: string
          cover_url?: string | null
          created_at?: string
          description?: string
          featured?: boolean
          features?: string[]
          file_path?: string | null
          gallery?: string[]
          game_pass_id?: string | null
          id?: string
          name: string
          price_cents?: number
          price_robux?: number | null
          seller_id?: string | null
          short_description?: string
          slug: string
          youtube_id?: string | null
        }
        Update: {
          active?: boolean
          category?: string
          cover_url?: string | null
          created_at?: string
          description?: string
          featured?: boolean
          features?: string[]
          file_path?: string | null
          gallery?: string[]
          game_pass_id?: string | null
          id?: string
          name?: string
          price_cents?: number
          price_robux?: number | null
          seller_id?: string | null
          short_description?: string
          slug?: string
          youtube_id?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          id: string
          roblox_avatar_url: string | null
          roblox_user_id: string | null
          roblox_username: string | null
          roblox_verified: boolean
        }
        ComputedFields: never
        Insert: {
          id: string
          roblox_avatar_url?: string | null
          roblox_user_id?: string | null
          roblox_username?: string | null
          roblox_verified?: boolean
        }
        Update: {
          id?: string
          roblox_avatar_url?: string | null
          roblox_user_id?: string | null
          roblox_username?: string | null
          roblox_verified?: boolean
        }
        Relationships: []
      }
      roblox_identities: {
        Row: {
          roblox_user_id: string
          user_id: string
          verified_at: string
        }
        ComputedFields: never
        Insert: {
          roblox_user_id: string
          user_id: string
          verified_at?: string
        }
        Update: {
          roblox_user_id?: string
          user_id?: string
          verified_at?: string
        }
        Relationships: []
      }
      roblox_verification_attempts: {
        Row: {
          attempts: number
          roblox_user_id: string
          window_start: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          roblox_user_id: string
          window_start?: string
        }
        Update: {
          attempts?: number
          roblox_user_id?: string
          window_start?: string
        }
        Relationships: []
      }
      roblox_verifications: {
        Row: {
          created_at: string
          expires_at: string
          id: string
          invalidated: boolean
          pin_code: string
          user_id: string
          verified: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at: string
          id?: string
          invalidated?: boolean
          pin_code: string
          user_id: string
          verified?: boolean
        }
        Update: {
          created_at?: string
          expires_at?: string
          id?: string
          invalidated?: boolean
          pin_code?: string
          user_id?: string
          verified?: boolean
        }
        Relationships: []
      }
      robux_sales: {
        Row: {
          buyer_id: string
          commission_robux: number | null
          created_at: string
          game_pass_id: string
          id: string
          net_robux: number | null
          paid_at: string | null
          price_robux: number
          product_id: string
          promoter_commission_robux: number | null
          promoter_group_id: string | null
          promoter_settled_at: string | null
          promoter_settlement_reference: string | null
          roblox_user_id: string
          seller_id: string
          settlement_reference: string | null
          settlement_status: string
          status: string
        }
        ComputedFields: never
        Insert: {
          buyer_id: string
          commission_robux?: never
          created_at?: string
          game_pass_id: string
          id?: string
          net_robux?: number | null
          paid_at?: string | null
          price_robux: number
          product_id: string
          promoter_commission_robux?: never
          promoter_group_id?: string | null
          promoter_settled_at?: string | null
          promoter_settlement_reference?: string | null
          roblox_user_id: string
          seller_id: string
          settlement_reference?: string | null
          settlement_status?: string
          status?: string
        }
        Update: {
          buyer_id?: string
          commission_robux?: never
          created_at?: string
          game_pass_id?: string
          id?: string
          net_robux?: number | null
          paid_at?: string | null
          price_robux?: number
          product_id?: string
          promoter_commission_robux?: never
          promoter_group_id?: string | null
          promoter_settled_at?: string | null
          promoter_settlement_reference?: string | null
          roblox_user_id?: string
          seller_id?: string
          settlement_reference?: string | null
          settlement_status?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "robux_sales_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      seller_listings: {
        Row: {
          category: string
          cover_url: string | null
          created_at: string
          description: string
          file_path: string | null
          game_pass_id: string
          id: string
          name: string
          price_robux: number
          product_id: string | null
          seller_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          cover_url?: string | null
          created_at?: string
          description?: string
          file_path?: string | null
          game_pass_id: string
          id?: string
          name: string
          price_robux: number
          product_id?: string | null
          seller_id?: string
          status?: string
        }
        Update: {
          category?: string
          cover_url?: string | null
          created_at?: string
          description?: string
          file_path?: string | null
          game_pass_id?: string
          id?: string
          name?: string
          price_robux?: number
          product_id?: string | null
          seller_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "seller_listings_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      check_roblox_pin: {
        Args: { p_pin: string; p_roblox_id: string }
        Returns: boolean
      }
      check_robux_test_order: {
        Args: { p_game_pass_id: string; p_roblox_id: string }
        Returns: boolean
      }
      complete_roblox_pin: {
        Args: {
          p_avatar: string
          p_pin: string
          p_roblox_id: string
          p_username: string
        }
        Returns: boolean
      }
      confirm_robux_test_purchase: {
        Args: { p_game_pass_id: string; p_roblox_id: string }
        Returns: boolean
      }
      create_robux_test_order: {
        Args: Record<PropertyKey, never>
        Returns: {
          buyer_id: string
          commission_robux: number | null
          created_at: string
          game_pass_id: string
          id: string
          net_robux: number | null
          paid_at: string | null
          price_robux: number
          product_id: string
          promoter_commission_robux: number | null
          promoter_group_id: string | null
          promoter_settled_at: string | null
          promoter_settlement_reference: string | null
          roblox_user_id: string
          seller_id: string
          settlement_reference: string | null
          settlement_status: string
          status: string
        }[]
        SetofOptions: {
          from: "*"
          to: "robux_sales"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      issue_roblox_pin: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          expires_at: string
          id: string
          invalidated: boolean
          pin_code: string
          user_id: string
          verified: boolean
        }[]
        SetofOptions: {
          from: "*"
          to: "roblox_verifications"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      manage_promoter_sale: {
        Args: { _action: string; _reference?: string; _sale_id: string }
        Returns: undefined
      }
    }
    Enums: {
      app_role: "admin" | "user"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "user"],
    },
  },
} as const
