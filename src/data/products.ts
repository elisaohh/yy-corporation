import data from "../../content/products.json";
import { formatDimensions, formatMoq } from "@/lib/productFormat";
import { DEFAULT_GLASS_TYPE, GLASS_CATEGORY } from "./categories";

/**
 * 제품 데이터 — content/products.json(관리자 로그인 후 사이트에서 고친다)을 읽어 화면용으로 바꾼다.
 * - 화면에는 제품 코드만 쓴다. 제품명(내부 이름)은 절대 넣지 않는다 — 데이터에도 두지 않는다.
 * - 규격은 확인된 값만 넣는다. 비운 칸은 화면에 "—"로 나온다.
 * - 목록 순서 = 화면 순서. home이 켜진 제품만 홈 PRODUCT에 나온다(같은 순서).
 */

export interface Product {
  id: string;
  slug: string;
  name: string;
  /** data/categories.ts 의 slug */
  category: string;
  /** 사진 경로 — 첫 번째가 대표 이미지, 두 번째가 마우스 올림 이미지 */
  images: string[];
  code: string | null;
  capacity: string | null;
  dimensions: string | null;
  material: string | null;
  /** 병목(Neck) 규격 — 값이 있을 때만 표시 */
  neck?: string | null;
  /** 같은 모양 묶음(관리자 화면에서 적음) — 같은 값끼리 용량만 다른 같은 모양. 화면에 이 값은 나오지 않는다 */
  family: string | null;
  /** GLASS 안의 세부 종류(data/categories.ts glassTypes) — GLASS가 아니면 null */
  type: string | null;
  /** 최소 주문 수량 — 비우면 공통값(productMoq) */
  moq: string;
  /** 수입(중국) 제품 — 사진 오른쪽 위에 '수입' 표시 */
  imported: boolean;
  description?: string | null;
  /** 홈 PRODUCT에 보일지 */
  home: boolean;
  /** 기능 검증용 임시 항목 여부 */
  isPlaceholder: boolean;
}

interface ProductEntry {
  code: string;
  category?: string;
  capacity?: string;
  dimensions?: string;
  material?: string;
  neck?: string;
  family?: string;
  type?: string;
  moq?: string;
  imported?: boolean;
  description?: string;
  home?: boolean;
  images?: string[];
}

/** 최소 주문 수량 기본값 — 제품마다 따로 적지 않으면 이 값(2026-11-02 회사 확인) */
export const productMoq = "3,000개";

const text = (value?: string) => (value && value.trim() ? value.trim() : null);

export const products: Product[] = (data.items as ProductEntry[]).map((item) => {
  const code = item.code.trim();
  const slug = code.toLowerCase();
  return {
    id: slug,
    slug,
    name: code,
    category: item.category || GLASS_CATEGORY,
    images: (item.images ?? []).filter(Boolean),
    code,
    capacity: text(item.capacity),
    dimensions: text(formatDimensions(item.dimensions ?? "")),
    material: text(item.material),
    neck: text(item.neck),
    family: text(item.family),
    type: (item.category || GLASS_CATEGORY) === GLASS_CATEGORY ? item.type || DEFAULT_GLASS_TYPE : null,
    moq: text(formatMoq(item.moq ?? "")) ?? productMoq,
    imported: item.imported ?? false,
    description: text(item.description),
    home: item.home ?? false,
    isPlaceholder: false,
  };
});

/** 홈 PRODUCT에 보일 제품 */
export const homeProducts = products.filter((product) => product.home);

export function getProduct(slug: string): Product | undefined {
  return products.find((product) => product.slug === slug);
}

export function getProductById(id: string): Product | undefined {
  return products.find((product) => product.id === id);
}

const mlNumber = (product: Product) => Number(product.capacity?.match(/(\d+(?:\.\d+)?)\s*ml/i)?.[1] ?? Infinity);

const familyKey = (value?: string | null) => value?.trim().toUpperCase() || "";

/** 두 제품이 같은 모양으로 이어지는지 — 묶음 값이 같거나, 한쪽 묶음 칸에 다른 쪽 제품 코드를 적은 경우 */
function linked(a: Product, b: Product): boolean {
  const fa = familyKey(a.family);
  const fb = familyKey(b.family);
  if (fa && fa === fb) return true;
  return (!!fa && fa === familyKey(b.code)) || (!!fb && fb === familyKey(a.code));
}

/**
 * 같은 모양 묶음의 제품들(자기 자신 포함) — 작은 용량부터. 묶음이 없거나 혼자면 빈 목록.
 * 같은 이름을 적은 제품끼리 묶고, 묶음 칸에 상대 제품 코드를 적어도 이어진다(2026-11-26).
 */
export function sameShape(product: Product): Product[] {
  const group = new Set<Product>([product]);
  for (let grew = true; grew; ) {
    grew = false;
    for (const p of products) {
      if (!group.has(p) && [...group].some((g) => linked(g, p))) {
        group.add(p);
        grew = true;
      }
    }
  }
  const list = [...group].sort((a, b) => mlNumber(a) - mlNumber(b));
  return list.length > 1 ? list : [];
}

/** 제품이 한 개라도 있는 카테고리인지 */
export function hasProducts(categorySlug: string): boolean {
  return products.some((product) => product.category === categorySlug);
}

/** 문의 폼에 넣을 제품 표기: 제품 코드 */
export function productInquiryLabel(product: Product): string {
  return product.code ?? product.name;
}

/** 목록 한 번에 보여 줄 개수 — 초과 시 LOAD MORE (기획서 부록 D) */
export const PRODUCTS_PAGE_SIZE = 60;
