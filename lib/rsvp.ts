export const eventStart = Date.parse("2026-12-30T10:00:00+05:00");
export const eventEnd = Date.parse("2026-12-30T15:00:00+05:00");
export type Answer = { name: string; attending: boolean };
export type Entry = Answer & { updatedAt: number };
export function normalize(value: string) {
  return value.normalize("NFC").trim().replace(/\s+/gu, " ");
}
export function validName(name: string) {
  return (
    name.length <= 80 &&
    /^(?=(?:[^\p{L}]*\p{L}){2})[\p{L}\p{M}][\p{L}\p{M} '.‘’ʻʼ`\-]*$/u.test(name)
  );
}
