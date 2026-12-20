export type Locale = 'vi' | 'en';

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  balance_vnd: number;
  is_admin: boolean;
}

export interface VietQrConfig {
  bank_id: string;
  account_no: string;
  account_name: string;
  template: string;
  configured: boolean;
}

export interface ActiveAnnouncement {
  id: number;
  title_vi: string;
  title_en: string;
  content_vi: string;
  content_en: string;
  image_url: string | null;
  button_text: string | null;
  button_url: string | null;
  show_once_per_session: boolean;
}

export interface SharedPageProps {
  [key: string]: unknown;
  locale: Locale;
  auth: {
    user: AuthUser | null;
  };
  flash: {
    success: string | null;
    error: string | null;
  };
  vietqrConfig: VietQrConfig;
  activeAnnouncement: ActiveAnnouncement | null;
  errors: Record<string, string>;
}

export interface ServiceItem {
  id: number;
  category_id: number | null;
  parent_category_id: number;
  service_type: 'api' | 'manual' | string;
  name_vi: string;
  name_en: string;
  description_vi: string | null;
  description_en: string | null;
  platform: string;
  category: string | null;
  type: string;
  price_vnd: number;
  min: number;
  max: number;
  refill: boolean;
  cancel: boolean;
}

export interface SubCategoryGroup {
  id: number;
  slug: string;
  name_vi: string;
  name_en: string;
  services: ServiceItem[];
}

export interface ParentCategoryGroup {
  id: number;
  slug: string;
  name_vi: string;
  name_en: string;
  count: number;
  subcategories: SubCategoryGroup[];
}

export interface FeedbackItem {
  id: number;
  user_name: string;
  rating: number;
  comment: string;
  created_at: string | null;
}

export interface OrderItem {
  id: number;
  order_type: 'api' | 'manual' | string;
  external_order_id: string | null;
  service_name_vi: string;
  service_name_en: string;
  platform: string;
  link: string;
  quantity: number;
  runs: number | null;
  interval: number | null;
  unit_price_vnd: number;
  total_charge_vnd: number;
  refunded_vnd: number;
  start_count: number | null;
  remains: number | null;
  status: string;
  customer_note: string | null;
  admin_note: string | null;
  can_refill: boolean;
  can_cancel: boolean;
  refill_id: string | null;
  refill_status: string | null;
  last_error: string | null;
  created_at: string | null;
  last_synced_at: string | null;
}

export interface Paginated<T> {
  data: T[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  links: Array<{
    url: string | null;
    label: string;
    active: boolean;
  }>;
}

export interface DepositItem {
  id: number;
  reference_code: string;
  amount_vnd: number;
  status: 'pending' | 'approved' | 'rejected' | string;
  note: string | null;
  qr_url: string | null;
  created_at: string | null;
  approved_at: string | null;
  user?: {
    id: number;
    name: string;
    email: string;
    balance_vnd: number;
  } | null;
}

export interface ProviderSummary {
  id: number;
  name: string;
  slug: string;
  currency: string;
  usd_to_vnd_rate: number;
  balance: number | null;
  is_active: boolean;
  last_synced_at: string | null;
  api_url: string;
  has_api_key: boolean;
}

export interface AdminCategoryNode {
  id: number;
  parent_id: number | null;
  name_vi: string;
  name_en: string;
  slug: string;
  icon: string | null;
  sort_order: number;
  is_active: boolean;
  services_count: number;
  children?: AdminCategoryNode[];
}

export interface AdminServiceItem {
  id: number;
  service_type: 'api' | 'manual' | string;
  category_id: number | null;
  category_label: string;
  provider_name: string | null;
  provider_slug: string | null;
  usd_to_vnd_rate: number;
  external_service_id: string | null;
  raw_name: string;
  display_name_vi: string | null;
  description_vi: string | null;
  description_en: string | null;
  platform: string;
  category: string | null;
  provider_rate_usd: number;
  markup_percent: number;
  fixed_price_vnd: number | null;
  price_vnd: number;
  min: number;
  max: number;
  refill: boolean;
  cancel: boolean;
  is_active: boolean;
  provider_removed_at: string | null;
}

export interface AdminManualOrderItem {
  id: number;
  service_name: string;
  user_name: string;
  user_email: string;
  link: string;
  quantity: number;
  total_charge_vnd: number;
  refunded_vnd: number;
  status: string;
  customer_note: string | null;
  admin_note: string | null;
  created_at: string | null;
}

export interface AdminAnnouncementItem {
  id: number;
  title_vi: string;
  title_en: string | null;
  content_vi: string;
  content_en: string | null;
  image_url: string | null;
  button_text: string | null;
  button_url: string | null;
  is_active: boolean;
  show_once_per_session: boolean;
  starts_at: string | null;
  ends_at: string | null;
}

export interface AdminFeedbackItem {
  id: number;
  user_name: string;
  user_email: string;
  order_id: number | null;
  rating: number;
  comment: string;
  is_approved: boolean;
  created_at: string | null;
}
