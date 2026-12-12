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

const resolveGoogleDriveImageUrl = (value) => {
  const rawUrl = String(value || "").trim();
  if (!/^https?:\/\//i.test(rawUrl)) return rawUrl;

  try {
    const url = new URL(rawUrl);
    const hostname = url.hostname.toLowerCase();
    const isGoogleDriveHost = hostname === "drive.google.com" || hostname === "docs.google.com";
    if (!isGoogleDriveHost) return rawUrl;

    const explicitId = url.searchParams.get("id");
    const pathId =
      url.pathname.match(/\/file\/d\/([^/]+)/i)?.[1] ||
      url.pathname.match(/\/document\/d\/([^/]+)/i)?.[1] ||
      url.pathname.match(/\/d\/([^/]+)/i)?.[1];
    const fileId = String(explicitId || pathId || "").trim();
    if (!fileId) return rawUrl;

    const resolved = new URL("https://drive.google.com/uc");
    resolved.searchParams.set("export", "view");
    resolved.searchParams.set("id", fileId);
    return resolved.toString();
  } catch {
    return rawUrl;
  }
};

const resolveShareImageUrl = (value) => (
  resolveGoogleDriveImageUrl(resolveOneDriveImageUrl(value))
);

export {
  resolveOneDriveImageUrl,
  resolveGoogleDriveImageUrl,
  resolveShareImageUrl,
};
