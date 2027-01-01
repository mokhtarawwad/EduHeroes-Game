"""Saves the game as a numbered version on the public GitHub repository, and brings old versions back.

  python tools/publish.py "what changed"      save a new version (v1, v2, v3 ...) and upload it
  python tools/publish.py --list              show all versions
  python tools/publish.py --restore v3        bring version 3 back into the game (what you have now is saved first)
  python tools/publish.py --pull              bring changes that were merged on GitHub into the game

Only the files in COPY leave this computer. The textbooks, the scanned pages, reports and logs never do. The upload stops if a
private word (a child's name, an email, a folder of this computer) is found in any file."""
from fnmatch import fnmatch
import io, tarfile, re, shutil, subprocess, sys
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT.parent / "EduHeroes-Game"
REPO = "mokhtarawwad/EduHeroes-Game"
AUTHOR = ["-c", "user.name=mokhtarawwad", "-c", "user.email=1587023+mokhtarawwad@users.noreply.github.com"]
GAME = Path("06_Application/frontend")
COPY = {GAME: Path("."), Path("tools/public"): Path("."), Path("tools/build_find_voice.py"): Path("tools/build_find_voice.py"), Path("tools/build_english_voice.py"): Path("tools/build_english_voice.py"), Path("tools/build_toons.py"): Path("tools/build_toons.py"),
        Path("tools/build_hub_voice.py"): Path("tools/build_hub_voice.py"), Path("tools/build_young_voice.py"): Path("tools/build_young_voice.py"), Path("tools/build_game_voice.py"): Path("tools/build_game_voice.py"), Path("tools/publish.py"): Path("tools/publish.py"), Path("tools/build_planets.py"): Path("tools/build_planets.py"),
        Path(".claude/skills/papermorph"): Path(".claude/skills/papermorph")}
SKIP = re.compile(r"(^|/)(qa_[^/]*|__pycache__|node_modules|\.git)(/|$)|planets/p\d+\.png$|^assets/studio/|\.(pdf|sqlite|log|bak|zip|env)$", re.I)
WORDS = ROOT / "tools" / "private_words.txt"   # one word a line; this list is never uploaded
HOLD = ROOT / "tools" / "publish_hold.txt"     # one path or pattern a line: new work the user has not approved yet; the public copy stays as it was
TEXT = {".js", ".html", ".css", ".json", ".md", ".py", ".txt", ".svg", ".yml"}

def git(*a, check=True):
    r = subprocess.run(["git", *AUTHOR, *a], cwd=PUBLIC, capture_output=True, text=True, encoding="utf-8")
    if check and r.returncode: sys.exit(f"git {a[0]} failed:\n{r.stderr.strip()[-800:]}")
    return r.stdout.strip()

def versions(): return sorted((t for t in git("tag").split() if re.fullmatch(r"v\d+", t)), key=lambda t: int(t[1:]))

def files():
    """Every (source, target) pair that goes public."""
    for src, dst in COPY.items():
        s = ROOT / src
        if s.is_file(): yield s, dst; continue
        for f in sorted(s.rglob("*")):
            rel = f.relative_to(s)
            if f.is_file() and not SKIP.search(rel.as_posix()): yield f, dst / rel

def save(message):
    if not (PUBLIC / ".git").exists(): sys.exit(f"{PUBLIC} is not ready")
    if not WORDS.exists(): sys.exit(f"{WORDS} is missing, so private words cannot be checked. Nothing was uploaded.")
    words = [w.strip() for w in WORDS.read_text(encoding="utf-8").splitlines() if w.strip()]
    private = re.compile("|".join(rf"(?<!\w){re.escape(w)}(?!\w)" for w in words) + r"|[A-Za-z]:[\\/]+Users[\\/]", re.I)
    hold = [w.strip() for w in HOLD.read_text(encoding="utf-8").splitlines() if w.strip() and not w.startswith("#")] if HOLD.exists() else []
    held = lambda d: any(fnmatch(d.as_posix(), h) for h in hold)
    every = list(files()); pairs = [(f, d) for f, d in every if not held(d)]; found = []
    if hold: print(f"held back: {len(every) - len(pairs)} files")
    for f, _ in pairs:
        if f.suffix.lower() in TEXT and "papermorph" not in f.as_posix():
            m = private.search(f.read_text(encoding="utf-8", errors="ignore"))
            if m: found.append(f.relative_to(ROOT).as_posix())
    if found: sys.exit("Stopped, private words found in:\n" + "\n".join(found[:20]))
    git("fetch", "-q", "--tags", "origin", check=False)
    if git("rev-parse", "--verify", "-q", "origin/main", check=False) and git("rev-list", "HEAD..origin/main", "--count", check=False) not in ("", "0"):
        sys.exit("GitHub has changes that are not in the game yet. Run: python tools/publish.py --pull")
    keep = {d.as_posix() for _, d in every} | {"CHANGELOG.md"}
    for old in git("ls-files", "-z").split("\0"):
        if old and old not in keep: (PUBLIC / old).unlink(missing_ok=True)   # still kept in every earlier version
    for f, d in pairs:
        t = PUBLIC / d; t.parent.mkdir(parents=True, exist_ok=True)
        if not t.exists() or t.stat().st_size != f.stat().st_size or t.read_bytes() != f.read_bytes(): shutil.copy2(f, t)
    git("add", "-A")
    if not git("status", "--porcelain") and git("tag", "--points-at", "HEAD", check=False): print("nothing changed, no new version"); return
    log = PUBLIC / "CHANGELOG.md"; old = log.read_text(encoding="utf-8") if log.exists() else "# Versions\n"
    # A version published from another computer or session may have no tag, so the list of versions counts too.
    v = f"v{max([int(x[1:]) for x in versions()] + [int(x) for x in re.findall(r'^## v([0-9]+)', old, re.M)] + [0]) + 1}"
    log.write_text(old.replace("# Versions\n", f"# Versions\n\n## {v} ({date.today()})\n{message}\n", 1), encoding="utf-8", newline="\n")
    git("add", "-A"); git("commit", "-q", "-m", f"{v}: {message}\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>"); git("tag", v)
    git("push", "-q", "origin", "HEAD:main", v); print(f"saved {v} | {len(pairs)} files | https://github.com/{REPO}/tree/{v}")

def home(name):
    """Where a public file lives in this project."""
    for src, dst in COPY.items():
        if (ROOT / src).is_file() and name == dst.as_posix(): return ROOT / src
        if dst != Path(".") and name.startswith(dst.as_posix() + "/"): return ROOT / src / name[len(dst.as_posix()) + 1:]
    page = ROOT / "tools/public" / name
    return page if page.exists() else ROOT / GAME / name

def into_game(old, new):
    """Writes every file that differs between two versions into the project. It never deletes a file: it names it instead."""
    # One archive with all files: asking Git for each file on its own took half an hour for a few thousand files.
    pack = tarfile.open(fileobj=io.BytesIO(subprocess.run(["git", "-c", "core.autocrlf=false", "archive", "--format=tar", new], cwd=PUBLIC, capture_output=True, check=True).stdout)); tree = {m.name for m in pack.getmembers() if m.isfile()}
    n = 0; gone = []
    for name in git("diff", "--name-only", "-z", "--no-renames", old, new).split("\0"):
        if not name or name == "CHANGELOG.md": continue
        if name not in tree: gone.append(name); continue
        t = home(name); t.parent.mkdir(parents=True, exist_ok=True); t.write_bytes(pack.extractfile(name).read()); n += 1
    print(f"{n} files changed in the game" + (f"; {len(gone)} newer files were left in place, unused" if gone else ""))

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8"); sys.stderr.reconfigure(encoding="utf-8")
    a = sys.argv[1:]
    if a[:1] == ["--list"]: print(git("log", "--tags", "--no-walk", "--format=%D  %cs  %s"))
    elif a[:1] == ["--restore"] and len(a) == 2:
        if a[1] not in versions(): sys.exit(f"no version {a[1]}; there are: {' '.join(versions())}")
        save(f"Saved before going back to {a[1]}"); into_game("HEAD", a[1]); save(f"Back to {a[1]}")
    elif a[:1] == ["--pull"]:
        # The local game is saved on its own branch first, then Git merges the two sides.
        git("fetch", "-q", "--tags", "origin"); before = git("rev-parse", "HEAD")
        for f, d in files(): t = PUBLIC / d; t.parent.mkdir(parents=True, exist_ok=True); shutil.copy2(f, t)
        git("add", "-A")
        if git("status", "--porcelain"): git("commit", "-q", "-m", "Local changes before merging GitHub")
        local = git("rev-parse", "HEAD")
        r = subprocess.run(["git", *AUTHOR, "merge", "-q", "--no-edit", "origin/main"], cwd=PUBLIC, capture_output=True, text=True)
        if r.returncode: names = git("diff", "--name-only", "--diff-filter=U"); git("merge", "--abort"); git("reset", "-q", "--soft", before); sys.exit("The same lines were changed on both sides. Nothing was touched. Files:\n" + names)
        into_game(local, "HEAD"); print('now run: python tools/publish.py "merged changes"')
    elif len(a) == 1 and not a[0].startswith("-"): save(a[0])
    else: print(__doc__)
