const taka = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

export const formatTaka = (amount: number) => `৳${taka.format(amount)}`;
export const formatNumber = (value: number) => taka.format(value);

export const formatDate = (value: string | Date) => new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
export const formatDateTime = (value: string | Date) => new Date(value).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });

export function timeAgo(value: string | Date) {
  const seconds = Math.round((Date.now() - new Date(value).getTime()) / 1000);
  if (seconds < 60) return "just now";
  const units: [number, string][] = [
    [60, "minute"],
    [3600, "hour"],
    [86400, "day"],
    [604800, "week"],
    [2629800, "month"],
    [31557600, "year"],
  ];
  let label = "";
  for (let i = units.length - 1; i >= 0; i--) {
    if (seconds >= units[i][0]) {
      const count = Math.floor(seconds / units[i][0]);
      label = `${count} ${units[i][1]}${count === 1 ? "" : "s"} ago`;
      break;
    }
  }
  return label;
}

export const shortId = (id: string) => `#${id.slice(-8).toUpperCase()}`;

export function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export const CONDITION_LABEL = { new: "New", "like-new": "Like new", used: "Used", refurbished: "Refurbished" } as const;
