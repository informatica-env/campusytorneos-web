/** Forma (parcial) de las respuestas de wc/v3 que usamos. */

export interface WcMeta {
  id?: number;
  key: string;
  value: unknown;
  display_key?: string;
  display_value?: string;
}

export interface WcImage {
  id: number;
  src: string;
  alt: string;
}

export interface WcProduct {
  id: number;
  slug: string;
  name: string;
  type: string;
  status: string;
  description: string;
  short_description: string;
  price: string;
  regular_price: string;
  sale_price: string;
  purchasable: boolean;
  stock_status: "instock" | "outofstock" | "onbackorder";
  stock_quantity: number | null;
  images: WcImage[];
  categories: { id: number; name: string; slug: string }[];
  attributes: { id: number; name: string; slug?: string; variation: boolean; options: string[] }[];
  variations: number[];
  meta_data: WcMeta[];
}

export interface WcVariation {
  id: number;
  price: string;
  regular_price: string;
  sku: string;
  purchasable: boolean;
  stock_status: "instock" | "outofstock" | "onbackorder";
  stock_quantity: number | null;
  attributes: { id: number; name: string; option: string }[];
}

export interface WcGateway {
  id: string;
  title: string;
  description: string;
  enabled: boolean;
  order: number | string;
}

export interface WcOrder {
  id: number;
  number: string;
  order_key: string;
  status: string;
  currency: string;
  total: string;
  payment_method: string;
  payment_method_title: string;
  payment_url?: string;
  date_created: string;
  billing: { first_name: string; last_name: string; email: string };
  line_items: {
    name: string;
    total: string;
    meta_data: WcMeta[];
  }[];
}
