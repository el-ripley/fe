export const formatTimestamp = (value?: number | null) => {
  if (!value) return "None";
  const msValue = value > 1e12 ? value : value * 1000;
  return new Date(msValue).toLocaleString("vi-VN");
};

