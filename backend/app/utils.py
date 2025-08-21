import math
import re
from typing import Optional, Tuple

def sanitize_numeric(value):
    """Convert 'NaN'/nan-like to None; otherwise cast to int/float as appropriate."""
    if value is None:
        return None
    if isinstance(value, float) and math.isnan(value):
        return None
    if isinstance(value, str):
        v = value.strip().lower()
        if v in {"nan", "", "null", "none"}:
            return None
        # Try int then float
        try:
            if "." in v:
                return float(v)
            return int(v)
        except ValueError:
            return None
    return value

_op_pattern = re.compile(r"^\s*(<=|>=|=|<|>)\s*([-+]?[0-9]*\.?[0-9]+)\s*$")

def parse_comparison(expr: Optional[str]) -> Optional[Tuple[str, float]]:
    """Parse strings like '<=400', '>= 4.5' into (op, value)."""
    if not expr:
        return None
    m = _op_pattern.match(expr)
    if not m:
        return None
    op, val = m.group(1), float(m.group(2))
    return op, val

def parse_calories(cal_str: Optional[str]) -> Optional[int]:
    if not cal_str or not isinstance(cal_str, str):
        return None
    # Expect formats like '389 kcal' or '389kcal'
    m = re.search(r"([-+]?[0-9]+)", cal_str)
    if not m:
        return None
    try:
        return int(m.group(1))
    except Exception:
        return None
