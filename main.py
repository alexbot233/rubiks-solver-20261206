"""Write the brutally honest "Restart Required to Install Updates" popup.

The line interrupts real work: 40 unsaved tabs, the 2:47 AM paragraph, the
client email just sent. It admits, on purpose, it chose the worst possible
moment, then starts an eight-second countdown with no Cancel. Ensure, write.
"""

import os

POPUP_LINE = (
    'Restart Required to Install Updates: I picked this moment—2:47 AM '
    'paragraph, 40 unsaved tabs, the client email you just sent. Restarting '
    'in 8 seconds. No Cancel. "Remind me in 1 hour" is fiction.'
)


def ensure_popup_line() -> None:
    """Assert the line is non-empty, at most 199 chars, and mentions Restart Required."""
    assert isinstance(POPUP_LINE, str), "POPUP_LINE must be a string"
    assert 1 <= len(POPUP_LINE) <= 199, "POPUP_LINE must be 1..199 characters"
    assert POPUP_LINE.strip(), "POPUP_LINE must contain more than whitespace"
    assert "Restart Required" in POPUP_LINE, "POPUP_LINE must mention 'Restart Required'"


def write_popup(out_path: str) -> None:
    """Write the popup line as UTF-8 with no trailing newline."""
    # Write raw: no trailing newline, so the file holds only the line.
    with open(out_path, "w", encoding="utf-8", newline="") as handle:
        handle.write(POPUP_LINE)


def main() -> None:
    """Validate the line, then write it UTF-8 with no trailing newline."""
    ensure_popup_line()
    out_dir = os.environ.get("OUT_DIR", "/output")
    out_path = os.path.join(out_dir, "entry.txt")
    os.makedirs(os.path.dirname(out_path) or ".", exist_ok=True)
    write_popup(out_path)


if __name__ == "__main__":
    main()
