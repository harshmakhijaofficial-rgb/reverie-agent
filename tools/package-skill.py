"""Maintainer helper. Build the skill-only upload from the canonical files."""
from pathlib import Path
from zipfile import ZIP_STORED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parent.parent
out = ROOT / "downloads" / "reverie.zip"
out.parent.mkdir(exist_ok=True)
with ZipFile(out, "w", compression=ZIP_STORED) as archive:
    for source in (ROOT / "skills" / "reverie" / "SKILL.md", ROOT / "LICENSE"):
        member = ZipInfo("reverie/" + source.name)
        member.create_system = 3
        member.external_attr = 0o100644 << 16
        archive.writestr(member, source.read_bytes())
print(out)
