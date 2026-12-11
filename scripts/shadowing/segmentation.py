"""Gom các từ (kèm mốc thời gian) của Whisper thành câu. Hàm thuần, không cần cài thư viện."""

import re

# Ngừng lâu hơn mức này thì coi như sang câu mới, kể cả khi Whisper quên dấu chấm
PAUSE_SECONDS = 1.2
# Câu dài hơn số từ này thì cắt ở dấu phẩy gần nhất, để dễ đọc đuổi
MAX_WORDS = 22
MIN_WORDS_BEFORE_COMMA = 8

ENDS_SENTENCE = re.compile(r"[.!?…][\"'”’)\]]*$")
ENDS_CLAUSE = re.compile(r"[,;:—–][\"'”’)\]]*$")
ABBREVIATIONS = {"mr.", "mrs.", "ms.", "dr.", "prof.", "st.", "e.g.", "i.e.", "vs.", "etc."}


def _ends_sentence(text):
    return bool(ENDS_SENTENCE.search(text)) and text.lower() not in ABBREVIATIONS


def _make_sentence(words):
    return {
        "start": words[0]["start"],
        "end": words[-1]["end"],
        "text": " ".join(word["w"] for word in words),
        "vi": "",
        "words": words,
    }


def build_sentences(words):
    """words: [{w, start, end}] theo thứ tự thời gian."""
    sentences = []
    current = []
    for word in words:
        text = word["w"].strip()
        if not text:
            continue
        item = {"w": text, "start": round(word["start"], 2), "end": round(word["end"], 2)}
        if current and item["start"] - current[-1]["end"] >= PAUSE_SECONDS:
            sentences.append(_make_sentence(current))
            current = []
        current.append(item)

        if _ends_sentence(text):
            sentences.append(_make_sentence(current))
            current = []
        elif len(current) >= MAX_WORDS:
            cut = next(
                (
                    i + 1
                    for i in range(len(current) - 1, MIN_WORDS_BEFORE_COMMA - 2, -1)
                    if ENDS_CLAUSE.search(current[i]["w"])
                ),
                len(current),
            )
            sentences.append(_make_sentence(current[:cut]))
            current = current[cut:]
    if current:
        sentences.append(_make_sentence(current))
    return sentences
