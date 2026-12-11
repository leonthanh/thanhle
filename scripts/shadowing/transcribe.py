"""Tạo transcript có mốc thời gian từng từ cho cả thư mục MP3 (chạy offline trên máy).

    python transcribe.py "E:\\mindset 1 audio" --out "D:\\web-app\\shadowing-data"

File đã có transcript thì bỏ qua, nên dừng giữa chừng rồi chạy lại được.
"""

import argparse
import json
import re
import shutil
import sys
from pathlib import Path

from segmentation import build_sentences

REPO_ROOT = Path(__file__).resolve().parents[2]
PUNCTUATED_PROMPT = "Hello, good morning. How can I help you? Yes, I'd like to book a table, please."


def natural_key(path):
    return [int(part) if part.isdigit() else part.lower() for part in re.split(r"(\d+)", path.name)]


def transcribe_file(model, source):
    segments, info = model.transcribe(
        str(source),
        language="en",
        word_timestamps=True,
        vad_filter=True,
        # Hai tùy chọn dưới giúp Whisper giữ dấu câu và viết hoa; thiếu chúng thì cả hội thoại dính thành một câu
        initial_prompt=PUNCTUATED_PROMPT,
        condition_on_previous_text=True,
    )
    words = [
        {"w": word.word, "start": word.start, "end": word.end}
        for segment in segments
        for word in (segment.words or [])
    ]
    return info.duration, build_sentences(words)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path, help="thư mục chứa file MP3 (tìm cả thư mục con)")
    parser.add_argument("--out", type=Path, required=True, help="thư mục shadowing-data")
    parser.add_argument("--model", default="medium.en", help="small.en nhanh hơn, medium.en chính xác hơn")
    parser.add_argument("--limit", type=int, help="chỉ xử lý N file đầu (để thử)")
    parser.add_argument("--force", action="store_true", help="tạo lại cả file đã có (mất bản dịch)")
    args = parser.parse_args()

    out = args.out.resolve()
    if out == REPO_ROOT or REPO_ROOT in out.parents:
        sys.exit("Không để dữ liệu trong repo: repo công khai, audio và transcript có bản quyền.")

    files = sorted(args.source.rglob("*.mp3"), key=natural_key)
    if not files:
        sys.exit(f"Không thấy file mp3 nào trong {args.source}")
    names = [file.stem for file in files]
    if len(set(names)) != len(names):
        sys.exit("Có file trùng tên ở các thư mục con, hãy đổi tên trước.")
    files = files[: args.limit]

    audio_dir = out / "audio"
    tracks_dir = out / "tracks"
    audio_dir.mkdir(parents=True, exist_ok=True)
    tracks_dir.mkdir(parents=True, exist_ok=True)

    model = None
    for number, source in enumerate(files, 1):
        target = tracks_dir / f"{source.stem}.json"
        shutil.copy2(source, audio_dir / source.name)
        if target.exists() and not args.force:
            print(f"[{number}/{len(files)}] {source.name}: đã có, bỏ qua", flush=True)
            continue

        if model is None:
            from faster_whisper import WhisperModel

            model = WhisperModel(args.model, device="cpu", compute_type="int8")

        duration, sentences = transcribe_file(model, source)
        track = {
            "id": source.stem,
            "file": source.name,
            "duration": round(duration, 2),
            "model": args.model,
            "sentences": sentences,
        }
        # Ghi ra file tạm rồi đổi tên, để dừng giữa chừng không để lại file hỏng
        temp = target.with_suffix(".tmp")
        temp.write_text(json.dumps(track, ensure_ascii=False, indent=1), encoding="utf-8")
        temp.replace(target)
        print(f"[{number}/{len(files)}] {source.name}: {len(sentences)} câu, {duration:.0f}s", flush=True)


if __name__ == "__main__":
    main()
