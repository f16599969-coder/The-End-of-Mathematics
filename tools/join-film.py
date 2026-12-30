#!/usr/bin/env python3
"""Reassemble The Other Side in the folder that holds all eight parts."""

import argparse
import hashlib
import os
from pathlib import Path
import shutil
import sys


FILM = "The-Other-Side-4K60.mp4"
TOTAL = 6_562_418_783
STRIDE = 820_302_348
PARTS = 8
SHA256 = "a8279e13d69ecc43e1f089748e422e08d401b31ee293ab716834c445850cf0fc"
BUFFER = 4 * 1024 * 1024


def verify(paths):
    digest = hashlib.sha256()
    size = 0
    for path in paths:
        with path.open("rb") as source:
            for block in iter(lambda: source.read(BUFFER), b""):
                digest.update(block)
                size += len(block)
    if size != TOTAL or digest.hexdigest() != SHA256:
        raise ValueError("File size or SHA-256 mismatch. 文件大小或 SHA-256 校验失败。")


def join(folder):
    output = folder / FILM
    if os.path.lexists(output):
        raise FileExistsError(f"Destination already exists. 已有同名文件，未覆盖。\n{output}")
    parts = [folder / f"{FILM}.{i:03d}" for i in range(1, PARTS + 1)]
    for i, path in enumerate(parts):
        if not path.is_file():
            raise FileNotFoundError(f"Missing part. 找不到分卷。\n{path}")
        expected = min(STRIDE, TOTAL - STRIDE * i)
        if path.stat().st_size != expected:
            raise ValueError(f"Incorrect part size. 分卷大小有误，应为 {expected:,} bytes。\n{path}")
    if shutil.disk_usage(folder).free < TOTAL:
        raise OSError("Need 6.57 GB of free space. 请至少预留 6.57 GB 空间。")

    print("Checking all eight parts… 正在校验全部八个分卷…", flush=True)
    verify(parts)
    # Exclusive creation also protects against a second copy starting during verification.
    target = output.open("xb")
    try:
        with target:
            for i, path in enumerate(parts, 1):
                print(f"Joining 合并中 [{i}/{PARTS}]  {path.name}", flush=True)
                with path.open("rb") as source:
                    shutil.copyfileobj(source, target, BUFFER)
            target.flush()
            os.fsync(target.fileno())
        print("Verifying the film… 正在校验合并后的影片…", flush=True)
        verify([output])
    except (OSError, ValueError, KeyboardInterrupt):
        print(f"Output unverified. Move it before retrying.\n"
              f"文件尚未通过校验，请移走后再试。\n{output}", file=sys.stderr)
        raise
    print(f"Verified · 校验通过\n{output}\nSHA-256  {SHA256}")


def main():
    parser = argparse.ArgumentParser(
        description="Join all eight parts into a verified 4K film. 合并八个分卷并校验 4K 影片。",
        epilog=f"Keep {FILM}.001 through .008 together. The MP4 is saved beside them. "
               "请将 .001 至 .008 放在同一目录，影片也会存到这里。原文件全部保留。",
        add_help=False,
    )
    parser.add_argument("-h", "--help", action="help", help="Show help · 查看帮助")
    parser.add_argument("folder", type=Path, nargs="?", default=Path(__file__).resolve().parent,
                        help="Parts folder, defaulting to the script folder. 分卷目录，默认与本脚本同目录。")
    args = parser.parse_args()
    try:
        join(args.folder.expanduser().resolve())
    except KeyboardInterrupt:
        print("Interrupted. 已中断。", file=sys.stderr)
        return 130
    except (OSError, ValueError, RuntimeError) as exc:
        print(f"Cannot finish · 未能完成\n{exc}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    for stream in (sys.stdout, sys.stderr):
        if hasattr(stream, "reconfigure"):
            stream.reconfigure(errors="backslashreplace")
    sys.exit(main())
