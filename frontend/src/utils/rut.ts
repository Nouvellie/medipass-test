// Formatea un RUT chileno en tiempo real con puntos y guion (ej: 12.345.678-5)
export function formatRut(rawValue: string): string {
  const cleaned = rawValue.replace(/[^0-9kK]/g, "").toUpperCase();
  if (cleaned.length <= 1) return cleaned;

  const body = cleaned.slice(0, -1);
  const checkDigit = cleaned.slice(-1);
  const formattedBody = body.replace(/\B(?=(\d{3})+(?!\d))/g, ".");

  return `${formattedBody}-${checkDigit}`;
}

// Valida el dígito verificador de un RUT chileno mediante algoritmo módulo 11
export function isValidRut(rawRut: string): boolean {
  const cleaned = rawRut.replace(/\./g, "").replace(/-/g, "").trim().toUpperCase();
  if (cleaned.length < 2) return false;

  const body = cleaned.slice(0, -1);
  const checkDigit = cleaned.slice(-1);

  if (!/^\d+$/.test(body) || !/^[0-9K]$/.test(checkDigit)) {
    return false;
  }

  let total = 0;
  let multiplier = 2;

  for (let i = body.length - 1; i >= 0; i--) {
    total += Number(body[i]) * multiplier;
    multiplier = multiplier === 7 ? 2 : multiplier + 1;
  }

  const remainder = 11 - (total % 11);
  const expectedDigit =
    remainder === 11 ? "0" : remainder === 10 ? "K" : String(remainder);

  return checkDigit === expectedDigit;
}

// Retorna la fecha local actual en formato YYYY-MM-DD sin desfase horario UTC
export function getLocalTodayIso(): string {
  return new Date().toLocaleDateString("en-CA");
}