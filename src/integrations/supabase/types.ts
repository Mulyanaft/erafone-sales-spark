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
      activity_logs: {
        Row: {
          action: string
          created_at: string
          description: string
          entity: string | null
          entity_id: string | null
          id: string
          store_id: string | null
          user_id: string | null
        }
        Insert: {
          action: string
          created_at?: string
          description?: string
          entity?: string | null
          entity_id?: string | null
          id?: string
          store_id?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          description?: string
          entity?: string | null
          entity_id?: string | null
          id?: string
          store_id?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "activity_logs_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      copilot_conversations: {
        Row: {
          created_at: string
          id: string
          store_id: string | null
          title: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          store_id?: string | null
          title?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          store_id?: string | null
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "copilot_conversations_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      copilot_messages: {
        Row: {
          content: string
          conversation_id: string
          created_at: string
          feedback: number | null
          id: string
          product_ids: string[]
          role: string
          sources: Json
        }
        Insert: {
          content: string
          conversation_id: string
          created_at?: string
          feedback?: number | null
          id?: string
          product_ids?: string[]
          role: string
          sources?: Json
        }
        Update: {
          content?: string
          conversation_id?: string
          created_at?: string
          feedback?: number | null
          id?: string
          product_ids?: string[]
          role?: string
          sources?: Json
        }
        Relationships: [
          {
            foreignKeyName: "copilot_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "copilot_conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      knowledge_articles: {
        Row: {
          author_id: string | null
          body: string
          category: string
          id: string
          is_sample: boolean
          status: string
          store_id: string | null
          summary: string
          tags: string[]
          title: string
          updated_at: string
        }
        Insert: {
          author_id?: string | null
          body?: string
          category: string
          id?: string
          is_sample?: boolean
          status?: string
          store_id?: string | null
          summary?: string
          tags?: string[]
          title: string
          updated_at?: string
        }
        Update: {
          author_id?: string | null
          body?: string
          category?: string
          id?: string
          is_sample?: boolean
          status?: string
          store_id?: string | null
          summary?: string
          tags?: string[]
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "knowledge_articles_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      product_images: {
        Row: {
          id: string
          path: string
          product_id: string
          sort: number
        }
        Insert: {
          id?: string
          path: string
          product_id: string
          sort?: number
        }
        Update: {
          id?: string
          path?: string
          product_id?: string
          sort?: number
        }
        Relationships: [
          {
            foreignKeyName: "product_images_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_import_jobs: {
        Row: {
          created_at: string
          failed_rows: number
          file_name: string
          id: string
          status: string
          uploaded_by: string | null
          valid_rows: number
        }
        Insert: {
          created_at?: string
          failed_rows?: number
          file_name: string
          id?: string
          status?: string
          uploaded_by?: string | null
          valid_rows?: number
        }
        Update: {
          created_at?: string
          failed_rows?: number
          file_name?: string
          id?: string
          status?: string
          uploaded_by?: string | null
          valid_rows?: number
        }
        Relationships: []
      }
      product_import_rows: {
        Row: {
          data: Json
          errors: string[]
          id: string
          job_id: string
          line: number
        }
        Insert: {
          data: Json
          errors?: string[]
          id?: string
          job_id: string
          line: number
        }
        Update: {
          data?: Json
          errors?: string[]
          id?: string
          job_id?: string
          line?: number
        }
        Relationships: [
          {
            foreignKeyName: "product_import_rows_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "product_import_jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          base_price: number
          brand: string
          category: string
          colors: string[]
          highlights: string[]
          id: string
          is_sample: boolean
          name: string
          scores: Json
          selling_points: string[]
          sku: string
          specs: Json
          status: string
          target_customers: string[]
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          base_price?: number
          brand?: string
          category: string
          colors?: string[]
          highlights?: string[]
          id?: string
          is_sample?: boolean
          name: string
          scores?: Json
          selling_points?: string[]
          sku: string
          specs?: Json
          status?: string
          target_customers?: string[]
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          base_price?: number
          brand?: string
          category?: string
          colors?: string[]
          highlights?: string[]
          id?: string
          is_sample?: boolean
          name?: string
          scores?: Json
          selling_points?: string[]
          sku?: string
          specs?: Json
          status?: string
          target_customers?: string[]
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          email: string | null
          full_name: string
          id: string
          last_active_at: string | null
          status: string
        }
        Insert: {
          created_at?: string
          email?: string | null
          full_name?: string
          id: string
          last_active_at?: string | null
          status?: string
        }
        Update: {
          created_at?: string
          email?: string | null
          full_name?: string
          id?: string
          last_active_at?: string | null
          status?: string
        }
        Relationships: []
      }
      promotion_products: {
        Row: {
          product_id: string
          promotion_id: string
        }
        Insert: {
          product_id: string
          promotion_id: string
        }
        Update: {
          product_id?: string
          promotion_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "promotion_products_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "promotion_products_promotion_id_fkey"
            columns: ["promotion_id"]
            isOneToOne: false
            referencedRelation: "promotions"
            referencedColumns: ["id"]
          },
        ]
      }
      promotion_stores: {
        Row: {
          promotion_id: string
          store_id: string
        }
        Insert: {
          promotion_id: string
          store_id: string
        }
        Update: {
          promotion_id?: string
          store_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "promotion_stores_promotion_id_fkey"
            columns: ["promotion_id"]
            isOneToOne: false
            referencedRelation: "promotions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "promotion_stores_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      promotions: {
        Row: {
          benefit_label: string
          created_at: string
          created_by: string | null
          description: string
          end_date: string
          id: string
          is_sample: boolean
          start_date: string
          terms: string[]
          title: string
          type: string
        }
        Insert: {
          benefit_label?: string
          created_at?: string
          created_by?: string | null
          description?: string
          end_date: string
          id?: string
          is_sample?: boolean
          start_date: string
          terms?: string[]
          title: string
          type: string
        }
        Update: {
          benefit_label?: string
          created_at?: string
          created_by?: string | null
          description?: string
          end_date?: string
          id?: string
          is_sample?: boolean
          start_date?: string
          terms?: string[]
          title?: string
          type?: string
        }
        Relationships: []
      }
      store_inventory: {
        Row: {
          price_override: number | null
          product_id: string
          stock: number
          store_id: string
          updated_at: string
        }
        Insert: {
          price_override?: number | null
          product_id: string
          stock?: number
          store_id: string
          updated_at?: string
        }
        Update: {
          price_override?: number | null
          product_id?: string
          stock?: number
          store_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "store_inventory_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "store_inventory_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      stores: {
        Row: {
          area: string | null
          code: string
          created_at: string
          id: string
          is_pilot: boolean
          name: string
          status: string
        }
        Insert: {
          area?: string | null
          code: string
          created_at?: string
          id?: string
          is_pilot?: boolean
          name: string
          status?: string
        }
        Update: {
          area?: string | null
          code?: string
          created_at?: string
          id?: string
          is_pilot?: boolean
          name?: string
          status?: string
        }
        Relationships: []
      }
      training_lessons: {
        Row: {
          content: string
          id: string
          module_id: string
          sort: number
          title: string
        }
        Insert: {
          content?: string
          id?: string
          module_id: string
          sort?: number
          title: string
        }
        Update: {
          content?: string
          id?: string
          module_id?: string
          sort?: number
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "training_lessons_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "training_modules"
            referencedColumns: ["id"]
          },
        ]
      }
      training_modules: {
        Row: {
          category: string
          description: string
          duration_minutes: number
          id: string
          is_sample: boolean
          level: string
          status: string
          title: string
        }
        Insert: {
          category?: string
          description?: string
          duration_minutes?: number
          id?: string
          is_sample?: boolean
          level?: string
          status?: string
          title: string
        }
        Update: {
          category?: string
          description?: string
          duration_minutes?: number
          id?: string
          is_sample?: boolean
          level?: string
          status?: string
          title?: string
        }
        Relationships: []
      }
      training_progress: {
        Row: {
          completed_at: string | null
          module_id: string
          progress: number
          quiz_score: number | null
          user_id: string
        }
        Insert: {
          completed_at?: string | null
          module_id: string
          progress?: number
          quiz_score?: number | null
          user_id: string
        }
        Update: {
          completed_at?: string | null
          module_id?: string
          progress?: number
          quiz_score?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "training_progress_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "training_modules"
            referencedColumns: ["id"]
          },
        ]
      }
      training_quiz_questions: {
        Row: {
          answer_index: number
          id: string
          module_id: string
          options: string[]
          question: string
        }
        Insert: {
          answer_index?: number
          id?: string
          module_id: string
          options?: string[]
          question: string
        }
        Update: {
          answer_index?: number
          id?: string
          module_id?: string
          options?: string[]
          question?: string
        }
        Relationships: [
          {
            foreignKeyName: "training_quiz_questions_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "training_modules"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          store_id: string | null
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          store_id?: string | null
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          store_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_store_leader: {
        Args: { _store_id: string; _user_id: string }
        Returns: boolean
      }
      is_store_member: {
        Args: { _store_id: string; _user_id: string }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "store_leader" | "sales_staff"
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
      app_role: ["admin", "store_leader", "sales_staff"],
    },
  },
} as const
