import { resolveGoogleDriveImageUrl, resolveOneDriveImageUrl, resolveShareImageUrl } from "./oneDriveImageUrls";

test("adds OneDrive's direct image parameter without removing sharing parameters", () => {
  expect(resolveOneDriveImageUrl(
    "https://tenant-my.sharepoint.com/:i:/g/personal/example/file.png?e=share-token"
  )).toBe(
    "https://tenant-my.sharepoint.com/:i:/g/personal/example/file.png?e=share-token&download=1"
  );
});

test("leaves non-OneDrive image URLs unchanged", () => {
  const imageUrl = "https://images.example.com/sport.png";
  expect(resolveOneDriveImageUrl(imageUrl)).toBe(imageUrl);
});

test("rewrites Google Drive file sharing URLs to direct-view image URLs", () => {
  expect(resolveGoogleDriveImageUrl(
    "https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUvWxYz/view?usp=sharing"
  )).toBe(
    "https://drive.google.com/uc?export=view&id=1AbCdEfGhIjKlMnOpQrStUvWxYz"
  );
});

test("prefers direct conversion for OneDrive and Google Drive in shared resolver", () => {
  expect(resolveShareImageUrl(
    "https://drive.google.com/open?id=1AbCdEfGhIjKlMnOpQrStUvWxYz"
  )).toBe(
    "https://drive.google.com/uc?export=view&id=1AbCdEfGhIjKlMnOpQrStUvWxYz"
  );
});
