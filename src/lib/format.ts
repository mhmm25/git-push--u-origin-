/** أدوات تنسيق التواريخ والأرقام بما يلائم التقارير الرسمية السعودية */

const gregorian = new Intl.DateTimeFormat("ar-SA-u-ca-gregory", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

const gregorianFull = new Intl.DateTimeFormat("ar-SA-u-ca-gregory", {
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

const hijri = new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

const timeFmt = new Intl.DateTimeFormat("ar-SA-u-ca-gregory", {
  hour: "2-digit",
  minute: "2-digit",
});

export function fmtDate(d: Date | string | null | undefined): string {
  if (!d) return "—";
  return gregorian.format(new Date(d));
}

export function fmtDateTime(d: Date | string | null | undefined): string {
  if (!d) return "—";
  return gregorianFull.format(new Date(d));
}

export function fmtHijri(d: Date | string | null | undefined): string {
  if (!d) return "—";
  return `${hijri.format(new Date(d))} هـ`;
}

export function fmtTime(d: Date | string | null | undefined): string {
  if (!d) return "—";
  return timeFmt.format(new Date(d));
}

export function fmtNum(n: number): string {
  return new Intl.NumberFormat("ar-SA-u-nu-latn").format(n);
}

export function fmtPercent(n: number): string {
  return `${new Intl.NumberFormat("ar-SA-u-nu-latn", { maximumFractionDigits: 1 }).format(n)}٪`;
}
