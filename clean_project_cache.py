"""Preview or remove the project-local pytest cache."""

import argparse
import stat
import subprocess
from pathlib import Path


ROOT = Path(__file__).resolve().parent
CACHE = ROOT / ".pytest_cache"
SIGNATURE = "Signature: 8a477f597d28d172789f06886806bc55"
FILES = {".gitignore", "CACHEDIR.TAG", "README.md", "v/cache/nodeids", "v/cache/lastfailed", "v/cache/stepwise"}
DIRS = {".", "v", "v/cache"}


def inspect():
    found = {}
    todo = [CACHE]
    while todo:
        path = todo.pop()
        mode = path.lstat()
        if path.is_symlink() or getattr(mode, "st_file_attributes", 0) & stat.FILE_ATTRIBUTE_REPARSE_POINT:
            raise ValueError("Cache contains a link or reparse point.")
        key = path.relative_to(CACHE).as_posix()
        if path.is_dir() and key in DIRS:
            todo.extend(path.iterdir())
        elif path.is_file() and key in FILES:
            found[path] = (mode.st_size, mode.st_mtime_ns)
        else:
            raise ValueError(f"Unexpected cache entry: {key}")
    tag = CACHE / "CACHEDIR.TAG"
    if tag not in found or not tag.read_text(encoding="utf-8").startswith(SIGNATURE):
        raise ValueError("Pytest cache marker is missing or invalid.")
    if (ROOT / ".git").exists():
        result = subprocess.check_output(["git", "-C", str(ROOT), "ls-files", "--", ".pytest_cache"],
                                         text=True, timeout=15)
        if result.strip():
            raise ValueError("Git tracks one or more cache files.")
    return found


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--apply", action="store_true")
    args = parser.parse_args()
    if not CACHE.exists() and not CACHE.is_symlink():
        print("No project-local pytest cache.")
        return
    before = inspect()
    print(f"Verified pytest cache: {sum(size for size, _ in before.values()):,} logical bytes.")
    if args.apply and input("Remove the listed pytest cache? Type YES: ") == "YES":
        if before != inspect():
            raise ValueError("Cache changed while awaiting confirmation.")
        for path in before:
            path.unlink()
        for directory in (CACHE / "v/cache", CACHE / "v", CACHE):
            if directory.exists():
                directory.rmdir()
        print("Project-local pytest cache removed.")


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, subprocess.SubprocessError) as exc:
        raise SystemExit(str(exc))
