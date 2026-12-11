const isOneDriveHost = (hostname) => (
  hostname === "1drv.ms" ||
  hostname === "onedrive.live.com" ||
  hostname === "onedrive.com" ||
  hostname.endsWith(".sharepoint.com")
);

const resolveOneDriveImageUrl = (value) => {
  const rawUrl = String(value || "").trim();
  if (!/^https?:\/\//i.test(rawUrl)) return rawUrl;

  try {
    const url = new URL(rawUrl);
    if (!isOneDriveHost(url.hostname.toLowerCase())) return rawUrl;
    url.searchParams.set("download", "1");
    return url.toString();
  } catch {
    return rawUrl;
  }
};

export { resolveOneDriveImageUrl };
