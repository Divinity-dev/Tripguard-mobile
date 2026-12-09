export const formatNaira = (amount) => {
  const value = Number(amount);

  if (!Number.isFinite(value)) {
    return "₦0";
  }

  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(value);
};

export const formatDate = (value, options = {}) => {
  if (!value) return "—";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...options,
  });
};

export const getApiMessage = (error, fallback = "Something went wrong.") =>
  error?.response?.data?.message || error?.userMessage || error?.message || fallback;