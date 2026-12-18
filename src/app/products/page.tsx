import type { Metadata } from "next";
import { Suspense } from "react";
import { PageIntro } from "@/components/layout/PageIntro";
import { EditButton, EditToolbar } from "@/components/edit/EditContext";
import { ProductCatalog } from "@/components/product/ProductCatalog";

/** 머리 영역 배경 이미지 — 교체할 때 이 경로만 바꾼다 */
const INTRO_IMAGE = "/assets/hero/hero-base.webp";

export const metadata: Metadata = { title: "제품", description: "와이와이코퍼레이션 화장품 용기 제품 — 유리 병, 단지(크림 용기), 드로퍼, 캡, 부자재." };

/** PRODUCT 소개 — 첫 문장은 엑셀 MAIN 시트 '대표 제품 소개'(유리용기) 문구 */
const productIntro = "다양한 용량과 디자인의 프리미엄 화장품 유리용기를 제공합니다. 제품을 선택하면 규격을 확인하고 바로 문의할 수 있습니다.";

/** 카탈로그 PDF — 파일을 바꾸면 ?v= 날짜도 바꾼다(브라우저가 4시간 동안 예전 파일을 기억하므로). 새 호를 낼 때는 경로 · 용량도 바꾼다 */
const CATALOG = { href: "/downloads/YY_Glass_Catalog_2026_Vol01.pdf?v=20261218b", size: "3.8MB" };


export default function ProductsPage() {
  return (
    <>
      <PageIntro
        title="Product"
        backdrop="d"
        gapAfter
        motionImage={INTRO_IMAGE}
        motionTone="light"
        intro={
          <>
            <p>{productIntro}</p>
            {/* 눈에 띄게 주 버튼(차콜 면, 호버 시 노랑) + 다운로드 아이콘 */}
            <a href={CATALOG.href} target="_blank" rel="noopener noreferrer" className="btn btn-primary group mt-8">
              <svg aria-hidden="true" viewBox="0 0 20 20" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10 3v10m0 0-4-4m4 4 4-4M4 16h12" />
              </svg>
              카탈로그 다운로드
              <span className="font-en text-[12px] tracking-[0.06em] opacity-70">PDF · {CATALOG.size}</span>
            </a>
          </>
        }
      />
      <EditToolbar className="container-yy -mt-4 mb-8 md:-mt-6">
        <EditButton request={{ type: "product", code: null }}>+ 제품 추가</EditButton>
        <EditButton request={{ type: "order" }}>순서 · 홈 노출</EditButton>
      </EditToolbar>
      <Suspense fallback={<div className="container-yy min-h-[60svh]" aria-busy="true" />}>
        <ProductCatalog />
      </Suspense>
    </>
  );
}
