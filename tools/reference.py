#!/usr/bin/env python3
"""Second, independent implementation of the coin schedule and difficulty rule.

Written from the formulas in docs/design.md, not from the Rust code. It writes the
files in vectors/, which the Rust tests must reproduce exactly.

    python3 tools/reference.py           rewrite vectors/
    python3 tools/reference.py --check   fail if vectors/ is out of date
"""
import pathlib
import sys

UNIT = 10**8
FULL = 250 * UNIT
HALVING = 2_000_000
RAMP = 43_200


def subsidy(h):
    if h == 0:
        return 0
    scheduled = FULL // 2 ** ((h - 1) // HALVING)
    return scheduled * h // RAMP if h <= RAMP else scheduled


def issued_through(h):
    total = sum(subsidy(i) for i in range(1, min(h, RAMP) + 1))
    era = 0
    while h > max(era * HALVING, RAMP) and FULL >> era:
        first = max(era * HALVING, RAMP) + 1
        last = min((era + 1) * HALVING, h)
        total += (last - first + 1) * (FULL >> era)
        era += 1
    return total


def trunc_div(a, b):
    """Division that rounds toward zero, as fixed-width integers do."""
    q = abs(a) // abs(b)
    return q if (a < 0) == (b < 0) else -q


def next_target(anchor, late_by, half_life, max_target):
    exponent = trunc_div(late_by * 65536, half_life)
    shifts, frac = divmod(exponent, 65536)
    factor = 65536 + (
        (195766423245049 * frac + 971821376 * frac**2 + 5127 * frac**3 + 2**47) >> 48
    )
    product = anchor * factor
    product = product << shifts if shifts >= 0 else product >> -shifts
    return min(max(product >> 16, 1), max_target)


def emission_rows():
    heights = [0, 1, 2, 3, 100, 720, 21_600, 43_199, 43_200, 43_201, 262_800, 1_051_200]
    for era in range(1, 37):
        heights += [era * HALVING, era * HALVING + 1]
    yield "height,subsidy,issued_through"
    for h in heights:
        yield f"{h},{subsidy(h)},{issued_through(h)}"


def difficulty_rows():
    spacing, max_target = 120, 2**254 - 1
    yield "anchor_target,parent_height,parent_seconds_after_anchor,half_life,next_target"
    for anchor in (2**253 - 1, 2**224 - 1, 0x1234567890ABCDEF << 128, 1):
        for half_life in (6 * 3600, 12 * 3600, 24 * 3600, 48 * 3600):
            for height in (0, 1, 720, 100_000):
                for late in (0, 1, -1, 119, -7_200, 7_200, 43_200, -43_200, 10**6, -(10**6), 10**8):
                    elapsed = spacing * height + late
                    if elapsed < 0:
                        continue
                    t = next_target(anchor, late, half_life, max_target)
                    yield f"{anchor:x},{height},{elapsed},{half_life},{t:x}"


def main():
    # Numbers printed in docs/design.md. If these fail, one of them is wrong.
    assert subsidy(1) == 578_703 and subsidy(2) == 1_157_407
    assert issued_through(10**9) == 99_460_012_469_979_200

    root = pathlib.Path(__file__).resolve().parent.parent / "vectors"
    stale = False
    for name, rows in (("emission.csv", emission_rows()), ("difficulty.csv", difficulty_rows())):
        text = "\n".join(rows) + "\n"
        path = root / name
        if "--check" in sys.argv:
            if not path.exists() or path.read_text() != text:
                print(f"{path} is out of date")
                stale = True
        else:
            path.write_text(text)
    sys.exit(stale)


if __name__ == "__main__":
    main()
