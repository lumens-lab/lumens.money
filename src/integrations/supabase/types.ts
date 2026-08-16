export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5";
  };
  public: {
    Tables: {
      budget_categories: {
        Row: {
          colour: string;
          created_at: string | null;
          icon: string;
          id: string;
          monthly_limit_cents: number | null;
          name: string;
          user_id: string;
        };
        Insert: {
          colour: string;
          created_at?: string | null;
          icon: string;
          id?: string;
          monthly_limit_cents?: number | null;
          name: string;
          user_id: string;
        };
        Update: {
          colour?: string;
          created_at?: string | null;
          icon?: string;
          id?: string;
          monthly_limit_cents?: number | null;
          name?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "budget_categories_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      contacts: {
        Row: {
          addressee_id: string;
          confirmed_at: string | null;
          created_at: string | null;
          id: string;
          requester_id: string;
          status: string;
        };
        Insert: {
          addressee_id: string;
          confirmed_at?: string | null;
          created_at?: string | null;
          id?: string;
          requester_id: string;
          status?: string;
        };
        Update: {
          addressee_id?: string;
          confirmed_at?: string | null;
          created_at?: string | null;
          id?: string;
          requester_id?: string;
          status?: string;
        };
        Relationships: [
          {
            foreignKeyName: "contacts_addressee_id_fkey";
            columns: ["addressee_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "contacts_requester_id_fkey";
            columns: ["requester_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      conversations: {
        Row: {
          created_at: string | null;
          id: string;
          last_message_at: string | null;
          participant_a: string;
          participant_b: string;
        };
        Insert: {
          created_at?: string | null;
          id?: string;
          last_message_at?: string | null;
          participant_a: string;
          participant_b: string;
        };
        Update: {
          created_at?: string | null;
          id?: string;
          last_message_at?: string | null;
          participant_a?: string;
          participant_b?: string;
        };
        Relationships: [
          {
            foreignKeyName: "conversations_participant_a_fkey";
            columns: ["participant_a"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "conversations_participant_b_fkey";
            columns: ["participant_b"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      ledger_entries: {
        Row: {
          amount_cents: number;
          balance_after_cents: number;
          category: string | null;
          created_at: string;
          description: string | null;
          direction: string;
          id: string;
          idempotency_key: string;
          transaction_ref: string;
          wallet_id: string;
        };
        Insert: {
          amount_cents: number;
          balance_after_cents: number;
          category?: string | null;
          created_at?: string;
          description?: string | null;
          direction: string;
          id?: string;
          idempotency_key: string;
          transaction_ref: string;
          wallet_id: string;
        };
        Update: {
          amount_cents?: number;
          balance_after_cents?: number;
          category?: string | null;
          created_at?: string;
          description?: string | null;
          direction?: string;
          id?: string;
          idempotency_key?: string;
          transaction_ref?: string;
          wallet_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "ledger_entries_wallet_id_fkey";
            columns: ["wallet_id"];
            isOneToOne: false;
            referencedRelation: "wallets";
            referencedColumns: ["id"];
          },
        ];
      };
      messages: {
        Row: {
          content_encrypted: string;
          content_type: string | null;
          conversation_id: string;
          created_at: string | null;
          delivered_at: string | null;
          id: string;
          is_read: boolean | null;
          media_url: string | null;
          payment_ref: string | null;
          read_at: string | null;
          sender_id: string;
        };
        Insert: {
          content_encrypted: string;
          content_type?: string | null;
          conversation_id: string;
          created_at?: string | null;
          delivered_at?: string | null;
          id?: string;
          is_read?: boolean | null;
          media_url?: string | null;
          payment_ref?: string | null;
          read_at?: string | null;
          sender_id: string;
        };
        Update: {
          content_encrypted?: string;
          content_type?: string | null;
          conversation_id?: string;
          created_at?: string | null;
          delivered_at?: string | null;
          id?: string;
          is_read?: boolean | null;
          media_url?: string | null;
          payment_ref?: string | null;
          read_at?: string | null;
          sender_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "messages_conversation_id_fkey";
            columns: ["conversation_id"];
            isOneToOne: false;
            referencedRelation: "conversations";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "messages_payment_ref_fkey";
            columns: ["payment_ref"];
            isOneToOne: false;
            referencedRelation: "transactions";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "messages_sender_id_fkey";
            columns: ["sender_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          avatar_url: string | null;
          bio: string | null;
          created_at: string | null;
          display_name: string;
          email: string | null;
          id: string;
          is_online: boolean | null;
          kyc_status: string | null;
          last_seen: string | null;
          phone: string | null;
          pin_hash: string | null;
          updated_at: string | null;
          username: string;
        };
        Insert: {
          avatar_url?: string | null;
          bio?: string | null;
          created_at?: string | null;
          display_name: string;
          email?: string | null;
          id: string;
          is_online?: boolean | null;
          kyc_status?: string | null;
          last_seen?: string | null;
          phone?: string | null;
          pin_hash?: string | null;
          updated_at?: string | null;
          username: string;
        };
        Update: {
          avatar_url?: string | null;
          bio?: string | null;
          created_at?: string | null;
          display_name?: string;
          email?: string | null;
          id?: string;
          is_online?: boolean | null;
          kyc_status?: string | null;
          last_seen?: string | null;
          phone?: string | null;
          pin_hash?: string | null;
          updated_at?: string | null;
          username?: string;
        };
        Relationships: [];
      };
      push_subscriptions: {
        Row: {
          created_at: string | null;
          id: string;
          subscription: Json;
          user_id: string;
        };
        Insert: {
          created_at?: string | null;
          id?: string;
          subscription: Json;
          user_id: string;
        };
        Update: {
          created_at?: string | null;
          id?: string;
          subscription?: Json;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "push_subscriptions_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      transactions: {
        Row: {
          amount_cents: number;
          category: string | null;
          completed_at: string | null;
          created_at: string | null;
          currency: string;
          id: string;
          method: string;
          note: string | null;
          recipient_id: string | null;
          recipient_wallet_id: string | null;
          sender_id: string | null;
          sender_wallet_id: string | null;
          status: string | null;
        };
        Insert: {
          amount_cents: number;
          category?: string | null;
          completed_at?: string | null;
          created_at?: string | null;
          currency?: string;
          id?: string;
          method: string;
          note?: string | null;
          recipient_id?: string | null;
          recipient_wallet_id?: string | null;
          sender_id?: string | null;
          sender_wallet_id?: string | null;
          status?: string | null;
        };
        Update: {
          amount_cents?: number;
          category?: string | null;
          completed_at?: string | null;
          created_at?: string | null;
          currency?: string;
          id?: string;
          method?: string;
          note?: string | null;
          recipient_id?: string | null;
          recipient_wallet_id?: string | null;
          sender_id?: string | null;
          sender_wallet_id?: string | null;
          status?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "transactions_recipient_id_fkey";
            columns: ["recipient_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "transactions_recipient_wallet_id_fkey";
            columns: ["recipient_wallet_id"];
            isOneToOne: false;
            referencedRelation: "wallets";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "transactions_sender_id_fkey";
            columns: ["sender_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "transactions_sender_wallet_id_fkey";
            columns: ["sender_wallet_id"];
            isOneToOne: false;
            referencedRelation: "wallets";
            referencedColumns: ["id"];
          },
        ];
      };
      wallets: {
        Row: {
          created_at: string | null;
          currency: string;
          id: string;
          is_default: boolean | null;
          name: string;
          user_id: string;
        };
        Insert: {
          created_at?: string | null;
          currency?: string;
          id?: string;
          is_default?: boolean | null;
          name?: string;
          user_id: string;
        };
        Update: {
          created_at?: string | null;
          currency?: string;
          id?: string;
          is_default?: boolean | null;
          name?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "wallets_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      wallet_balances: {
        Row: {
          balance_cents: number | null;
          wallet_id: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "ledger_entries_wallet_id_fkey";
            columns: ["wallet_id"];
            isOneToOne: false;
            referencedRelation: "wallets";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {},
  },
} as const;
