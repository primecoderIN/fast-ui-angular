export const joinPhone = (dialCode: string, digits: string): string => `${dialCode.trim()}${digits.trim()}`;

export const splitPhone = (value: string, dialCodes: readonly string[]): { dialCode: string; digits: string } => {
  const compact = value.replace(/[\s\-().]/g, "");
  if (compact === "") return { dialCode: "", digits: "" };
  const dialCode = dialCodes
    .filter((code) => code !== "" && compact.startsWith(code))
    .reduce((longest, code) => (code.length > longest.length ? code : longest), "");
  return { dialCode, digits: compact.slice(dialCode.length).replace(/\D/g, "") };
};

export const readInternationalPhone = (
  text: string,
  dialCodes: readonly string[],
): { dialCode: string; digits: string } | null => {
  const trimmed = text.trim();
  if (!trimmed.startsWith("+")) return null;
  const parts = splitPhone(trimmed, dialCodes);
  return parts.dialCode === "" ? null : parts;
};
