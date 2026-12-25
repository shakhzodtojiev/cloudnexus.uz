/** Django API bilan aloqa. Faqat serverda ishlaydi: API internetga ochilmagan. */
import { cache } from "react";

const API_URL = process.env.API_URL ?? "http://localhost:8000";

/** Saytning tashqi manzili, oxirida "/" siz. */
export const SITE_URL = (process.env.SITE_URL ?? "http://localhost:3000").replace(/\/+$/, "");

export type Site = {
  about_html: string;
  email: string;
  phone: string;
  telegram: string;
  address: string;
  has_services: boolean;
};

export type ServiceSummary = { title: string; slug: string; summary: string };
export type Service = ServiceSummary & { body_html: string };

export type Tag = { name: string; slug: string };

export type PostSummary = {
  title: string;
  slug: string;
  summary: string;
  published_at: string;
  tags: Tag[];
};
export type Post = PostSummary & { body_html: string; updated_at: string };
export type PostPage = {
  count: number;
  page: number;
  pages: number;
  results: PostSummary[];
};
export type PostFilter = { q?: string; tag?: string; page?: string };

export type Lead = { name: string; contact: string; message: string };

export type Sitemap = {
  services: string[];
  posts: { slug: string; updated_at: string }[];
};

async function request(path: string, init?: RequestInit): Promise<Response> {
  // Admin paneldagi o'zgarish saytda darhol ko'rinishi uchun kesh yo'q.
  return fetch(`${API_URL}/api/${path}`, {
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
    ...init,
  });
}

async function get<T>(path: string): Promise<T> {
  const response = await request(path);
  if (!response.ok) throw new Error(`API /${path}: ${response.status}`);
  return response.json();
}

async function find<T>(path: string): Promise<T | null> {
  const response = await request(path);
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`API /${path}: ${response.status}`);
  return response.json();
}

const EMPTY_SITE: Site = {
  about_html: "",
  email: "",
  phone: "",
  telegram: "",
  address: "",
  has_services: false,
};

/** Menyu va aloqa ma'lumotlari. API ishlamasa ham sahifa qobig'i ochiladi. */
export const getSite = cache(async (): Promise<Site> => {
  try {
    return await get<Site>("site/");
  } catch (error) {
    console.error("Sayt ma'lumotlari olinmadi:", error);
    return EMPTY_SITE;
  }
});

export const getServices = cache(() => get<ServiceSummary[]>("services/"));

export const getService = cache((slug: string) =>
  find<Service>(`services/${encodeURIComponent(slug)}/`),
);

export function getPosts(filter: PostFilter = {}): Promise<PostPage> {
  return get<PostPage>(`posts/${toQuery(filter)}`);
}

export const getPost = cache((slug: string) =>
  find<Post>(`posts/${encodeURIComponent(slug)}/`),
);

export const getTags = cache(() => get<Tag[]>("tags/"));

export const getSitemap = () => get<Sitemap>("sitemap/");

export function createLead(lead: Lead): Promise<Response> {
  return request("leads/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(lead),
    // Ariza saqlangach backend Telegram javobini kutadi. Erta uzib qo'yilsa,
    // saqlangan ariza mijozga "yuborilmadi" bo'lib ko'rinadi.
    signal: AbortSignal.timeout(30_000),
  });
}

/** Bo'sh qiymatlarsiz so'rov qatori: "?q=bulut&page=2" yoki "". */
export function toQuery(filter: PostFilter): string {
  const query = new URLSearchParams(
    Object.entries(filter).filter(([, value]) => value) as [string, string][],
  ).toString();
  return query && `?${query}`;
}
