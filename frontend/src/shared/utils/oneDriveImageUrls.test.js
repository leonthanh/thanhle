import { resolveOneDriveImageUrl } from "./oneDriveImageUrls";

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
