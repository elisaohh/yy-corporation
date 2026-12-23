/**
 * 제품 규격 표기 통일 — 사이즈 "38.0 x 74.4", MOQ "10,000개".
 * 화면에 보일 때와 관리자 화면에서 저장할 때 모두 거친다. 알아볼 수 없는 값은 적은 그대로 둔다(값을 바꾸지 않는다).
 */
const oneDecimal = (n: string) => (n.includes(".") ? n : `${n}.0`);

/** "38 × 74.4mm", "38.0X74.4" → "38.0 x 74.4" */
export function formatDimensions(value: string): string {
  const v = value.trim();
  const m = v.match(/^(\d+(?:\.\d+)?)\s*(?:mm)?\s*[x×*]\s*(\d+(?:\.\d+)?)\s*(?:mm)?$/i);
  return m ? `${oneDecimal(m[1])} x ${oneDecimal(m[2])}` : v;
}

/** "10000", "10,000", "10000 개" → "10,000개" */
export function formatMoq(value: string): string {
  const v = value.trim();
  const m = v.match(/^([\d,]+)\s*개?$/);
  const n = m ? Number(m[1].replace(/,/g, "")) : NaN;
  return n > 0 ? `${n.toLocaleString("en-US")}개` : v;
}
