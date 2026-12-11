import unittest

from segmentation import build_sentences


def words(*texts, gap=0.1):
    return [{"w": f" {text}", "start": i * (0.5 + gap), "end": i * (0.5 + gap) + 0.5} for i, text in enumerate(texts)]


class BuildSentencesTest(unittest.TestCase):
    def texts(self, items):
        return [sentence["text"] for sentence in build_sentences(items)]

    def test_splits_on_punctuation_but_not_abbreviations(self):
        self.assertEqual(
            self.texts(words("Hello", "Mr.", "Brown.", "How", "are", "you?")),
            ["Hello Mr. Brown.", "How are you?"],
        )

    def test_splits_on_long_pause(self):
        self.assertEqual(self.texts(words("one", "two", gap=2)), ["one", "two"])

    def test_cuts_long_sentence_at_last_comma(self):
        items = words(*(["a"] * 9 + ["b,"] + ["c"] * 15))
        sentences = build_sentences(items)
        self.assertTrue(sentences[0]["text"].endswith("b,"))
        self.assertEqual(sum(len(s["words"]) for s in sentences), 25)

    def test_sentence_times_come_from_words(self):
        sentence = build_sentences(words("Good", "morning."))[0]
        self.assertEqual((sentence["start"], sentence["end"]), (0.0, 1.1))


if __name__ == "__main__":
    unittest.main()
