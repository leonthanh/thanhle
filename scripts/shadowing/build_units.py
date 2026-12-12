"""Tạo units.json: track nào thuộc unit nào, dựa trên số/lời transcript trong sách giáo viên Mindset 1.

    python build_units.py "<Teacher_s Book.pdf>" --out "D:\\web-app\\shadowing-data"

Cần pypdf. Chạy sau transcribe.py.
"""

import argparse
import json
import re
from collections import Counter
from pathlib import Path

# (trang PDF bắt đầu unit, tên unit) của sách giáo viên Mindset for IELTS 1
UNITS = [
    (13, "Relationships"),
    (21, "Places and buildings"),
    (30, "Education and employment"),
    (39, "Food and drink"),
    (48, "Consumerism"),
    (57, "Leisure time"),
    (65, "Fame and the media"),
    (74, "Natural world"),
]
NGRAM = 4
MIN_MATCHES = 3


def ngrams(text):
    words = re.findall(r"[a-z']+", text.lower().replace("’", "'"))
    return {tuple(words[i : i + NGRAM]) for i in range(len(words) - NGRAM + 1)}


def unit_of_page(page):
    return sum(1 for start, _ in UNITS if page >= start)


def assign_units(track_texts, pages):
    """track_texts: {số track: lời}, pages: [chữ từng trang]. Trả về {số track: số unit}."""
    page_grams = [ngrams(text) for text in pages]
    found = {}
    for number, text in track_texts.items():
        grams = ngrams(text)
        scores = Counter()
        for page, other in enumerate(page_grams, 1):
            if unit_of_page(page):
                scores[unit_of_page(page)] += len(grams & other)
        # Tiêu đề "Transcript NN" là bằng chứng chắc nhất
        titled = [
            unit_of_page(page)
            for page, content in enumerate(pages, 1)
            if unit_of_page(page) and re.search(rf"(?i)transcript\s*0?{number}(?!\d)", content)
        ]
        if titled:
            found[number] = titled[0]
        elif scores and scores.most_common(1)[0][1] >= MIN_MATCHES:
            found[number] = scores.most_common(1)[0][0]

    # Track xếp theo thứ tự trong sách: không tìm thấy thì theo unit của track liền trước
    result = {}
    previous = None
    for number in sorted(track_texts):
        previous = found.get(number, previous)
        if previous:
            result[number] = previous
    return result, found


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("teacher_book", type=Path)
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args()

    from pypdf import PdfReader

    pages = [page.extract_text() or "" for page in PdfReader(args.teacher_book).pages]
    tracks = {}
    for file in (args.out / "tracks").glob("*.json"):
        data = json.loads(file.read_text(encoding="utf-8"))
        number = int(re.search(r"(\d+)$", data["id"]).group(1))
        tracks[number] = (data["id"], " ".join(s["text"] for s in data["sentences"]))

    # Track 1 là lời giới thiệu bản quyền, không thuộc unit nào
    texts = {number: text for number, (_, text) in tracks.items() if number > 1}
    result, found = assign_units(texts, pages)

    units = [
        {"number": i, "title": title, "tracks": [tracks[n][0] for n in sorted(result) if result[n] == i]}
        for i, (_, title) in enumerate(UNITS, 1)
    ]
    (args.out / "units.json").write_text(
        json.dumps({"book": "Mindset for IELTS 1", "units": units}, ensure_ascii=False, indent=1), encoding="utf-8"
    )
    for i, unit in enumerate(units, 1):
        numbers = [n for n in sorted(result) if result[n] == i]
        print(f"Unit {i} {unit['title']}: {len(numbers)} track {numbers}")
    guessed = sorted(set(result) - set(found))
    print("Đoán theo thứ tự (nên kiểm tra):", guessed or "không có")


if __name__ == "__main__":
    main()
