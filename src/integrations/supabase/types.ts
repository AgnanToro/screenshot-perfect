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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      cart_items: {
        Row: {
          created_at: string
          design_path: string | null
          id: string
          product_id: string
          quantity: number
          specs: Json
          user_id: string
          variant_index: number
        }
        Insert: {
          created_at?: string
          design_path?: string | null
          id?: string
          product_id: string
          quantity: number
          specs?: Json
          user_id: string
          variant_index?: number
        }
        Update: {
          created_at?: string
          design_path?: string | null
          id?: string
          product_id?: string
          quantity?: number
          specs?: Json
          user_id?: string
          variant_index?: number
        }
        Relationships: [
          {
            foreignKeyName: "cart_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          address: string
          courier: string
          created_at: string
          customer_name: string
          delivery: string
          extras: number
          id: string
          items: Json
          notes: string
          order_number: string
          payment_status: string
          picked_up_at: string | null
          picked_up_by: string | null
          pickup_ready: boolean
          pickup_token: string | null
          proof_path: string | null
          proof_submitted_at: string | null
          rejection_reason: string | null
          shipping: number
          subtotal: number
          total: number
          user_id: string
          verified_at: string | null
          verified_by: string | null
          whatsapp: string
        }
        Insert: {
          address?: string
          courier?: string
          created_at?: string
          customer_name: string
          delivery: string
          extras?: number
          id?: string
          items: Json
          notes?: string
          order_number: string
          payment_status?: string
          picked_up_at?: string | null
          picked_up_by?: string | null
          pickup_ready?: boolean
          pickup_token?: string | null
          proof_path?: string | null
          proof_submitted_at?: string | null
          rejection_reason?: string | null
          shipping?: number
          subtotal: number
          total: number
          user_id: string
          verified_at?: string | null
          verified_by?: string | null
          whatsapp: string
        }
        Update: {
          address?: string
          courier?: string
          created_at?: string
          customer_name?: string
          delivery?: string
          extras?: number
          id?: string
          items?: Json
          notes?: string
          order_number?: string
          payment_status?: string
          picked_up_at?: string | null
          picked_up_by?: string | null
          pickup_ready?: boolean
          pickup_token?: string | null
          proof_path?: string | null
          proof_submitted_at?: string | null
          rejection_reason?: string | null
          shipping?: number
          subtotal?: number
          total?: number
          user_id?: string
          verified_at?: string | null
          verified_by?: string | null
          whatsapp?: string
        }
        Relationships: []
      }
      products: {
        Row: {
          active: boolean
          category: string
          days: number
          description: string
          id: string
          image_url: string
          kind: string
          minimum: number
          name: string
          price: number | null
          size_extra: number
          slug: string
          variants: Json
          wholesale_price: number | null
        }
        Insert: {
          active?: boolean
          category: string
          days?: number
          description?: string
          id?: string
          image_url?: string
          kind?: string
          minimum?: number
          name: string
          price?: number | null
          size_extra?: number
          slug: string
          variants?: Json
          wholesale_price?: number | null
        }
        Update: {
          active?: boolean
          category?: string
          days?: number
          description?: string
          id?: string
          image_url?: string
          kind?: string
          minimum?: number
          name?: string
          price?: number | null
          size_extra?: number
          slug?: string
          variants?: Json
          wholesale_price?: number | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          address: string
          full_name: string
          id: string
          whatsapp: string
        }
        Insert: {
          address?: string
          full_name?: string
          id: string
          whatsapp?: string
        }
        Update: {
          address?: string
          full_name?: string
          id?: string
          whatsapp?: string
        }
        Relationships: []
      }
      store_settings: {
        Row: {
          address: string
          bank: string
          bank_account: string
          bank_owner: string
          hours: string
          id: number
          name: string
          shipping_fee: number | null
          whatsapp: string
        }
        Insert: {
          address?: string
          bank?: string
          bank_account?: string
          bank_owner?: string
          hours?: string
          id?: number
          name?: string
          shipping_fee?: number | null
          whatsapp?: string
        }
        Update: {
          address?: string
          bank?: string
          bank_account?: string
          bank_owner?: string
          hours?: string
          id?: number
          name?: string
          shipping_fee?: number | null
          whatsapp?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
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
      admin_order_action: {
        Args: {
          _action: string
          _id: string
          _reason?: string
          _token?: string
        }
        Returns: undefined
      }
      checkout_cart: {
        Args: {
          _address: string
          _courier: string
          _delivery: string
          _name: string
          _notes: string
          _whatsapp: string
        }
        Returns: string
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      submit_proof: {
        Args: { _order_id: string; _path: string }
        Returns: undefined
      }
    }
    Enums: {
      app_role: "admin" | "customer"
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
      app_role: ["admin", "customer"],
    },
  },
} as const
