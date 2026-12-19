import { pickEnglishVoice } from "../vocabGameUtils";

const voice = (name, lang = "en-GB") => ({ name, lang });

test("prefers a natural female voice over older system voices and male voices", () => {
  const voices = [
    voice("Microsoft Hazel - English (United Kingdom)"),
    voice("Microsoft Ryan Online (Natural) - English (United Kingdom)"),
    voice("Microsoft Libby Online (Natural) - English (United Kingdom)"),
    voice("Microsoft Sonia Online (Natural) - English (United Kingdom)"),
    voice("Google UK English Female"),
  ];
  expect(pickEnglishVoice(voices).name).toContain("Sonia");
  expect(pickEnglishVoice(voices.filter((v) => !/Sonia|Libby/.test(v.name))).name).toBe("Google UK English Female");
});

test("falls back to any English voice and ignores other languages", () => {
  expect(pickEnglishVoice([voice("Linh", "vi-VN"), voice("Daniel")]).name).toBe("Daniel");
  expect(pickEnglishVoice([voice("Linh", "vi-VN")])).toBeNull();
});
