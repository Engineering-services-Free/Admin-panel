export const formatIndianCurrency = (value: string): string =>
  `₹${Number(value).toLocaleString("en-IN")}`;

export const formatSalary = (
  from: string,
  to: string,
): string | undefined => {
  if (!from && !to) {
    return undefined;
  }

  if (from && to) {
    return `${formatIndianCurrency(from)} - ${formatIndianCurrency(to)}`;
  }

  return formatIndianCurrency(from || to);
};

export const parseSalary = (
  salary?: string,
): {
  from: string;
  to: string;
} => {
  if (!salary) {
    return {
      from: "",
      to: "",
    };
  }

  const [from = "", to = ""] = salary.split(" - ");

  return {
    from: from.replace(/[₹,\s]/g, ""),
    to: to.replace(/[₹,\s]/g, ""),
  };
};