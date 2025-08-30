export const phone = (val) => {
  if (!val) return "";
  const cleaned = val.replace(/\D/g, "");
  const match = cleaned.match(/^(\d{3})(\d{3})(\d{4})$/);
  if (!match) return "";
  return `(${match[1]}) ${match[2]}-${match[3]}`;
};
