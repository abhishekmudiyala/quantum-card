"""Build a vCard 3.0 so visitors can save the profile straight to their contacts."""


def _esc(value: str) -> str:
    return value.replace("\\", "\\\\").replace(";", r"\;").replace(",", r"\,").replace("\n", r"\n")


def build_vcard(profile) -> str:
    parts = profile.name.split(" ", 1)
    first, last = parts[0], parts[1] if len(parts) > 1 else ""
    lines = [
        "BEGIN:VCARD",
        "VERSION:3.0",
        f"N:{_esc(last)};{_esc(first)};;;",
        f"FN:{_esc(profile.name)}",
    ]
    if profile.title:
        lines.append(f"TITLE:{_esc(profile.title)}")
    if profile.company:
        lines.append(f"ORG:{_esc(profile.company)}")
    if profile.email:
        lines.append(f"EMAIL;TYPE=INTERNET:{profile.email}")
    if profile.phone:
        lines.append(f"TEL;TYPE=CELL:{_esc(profile.phone)}")
    for link in profile.links or []:
        lines.append(f"URL:{link['url']}")
    if profile.bio:
        lines.append(f"NOTE:{_esc(profile.bio)}")
    lines.append("END:VCARD")
    return "\r\n".join(lines) + "\r\n"
