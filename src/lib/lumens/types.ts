export type Profile = {
  id: string;
  username: string;
  display_name: string;
  email: string | null;
  phone: string | null;
  avatar_url: string | null;
  bio: string | null;
  is_online: boolean | null;
  last_seen: string | null;
  kyc_status: string | null;
  pin_hash: string | null;
  created_at: string | null;
  updated_at: string | null;
};

export type Wallet = {
  id: string;
  user_id: string;
  name: string;
  currency: string;
  is_default: boolean | null;
  created_at: string | null;
};

export type Transaction = {
  id: string;
  sender_id: string | null;
  recipient_id: string | null;
  amount_cents: number;
  currency: string;
  status: string | null;
  method: string;
  note: string | null;
  category: string | null;
  created_at: string | null;
};
