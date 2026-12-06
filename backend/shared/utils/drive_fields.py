"""
Helpers for drive authoring fields (salary / location / eligibility years).
"""
from __future__ import annotations

import re
from typing import Any, Dict, List, Optional, Union


def parse_salary_range(value: Any) -> Dict[str, Any]:
    """
    Robust CTC parse (D3).

    Accepts strings like '₹5-10 LPA', '5 - 10', '12 LPA', or dicts with min/max.
    Returns {min, max, currency, unit, ctc} where ctc is max (compat).
    """
    result = {
        "min": 0.0,
        "max": 0.0,
        "currency": "INR",
        "unit": "LPA",
        "ctc": 0.0,
    }

    if value is None or value == "":
        return result

    if isinstance(value, dict):
        currency = str(value.get("currency") or "INR").upper()
        unit = str(value.get("unit") or value.get("period") or "LPA").upper()
        try:
            min_v = float(value.get("minSalary", value.get("min", 0)) or 0)
        except (TypeError, ValueError):
            min_v = 0.0
        try:
            max_v = float(value.get("maxSalary", value.get("max", min_v)) or min_v)
        except (TypeError, ValueError):
            max_v = min_v
        if max_v < min_v:
            min_v, max_v = max_v, min_v
        result.update({"min": min_v, "max": max_v, "currency": currency, "unit": unit, "ctc": max_v})
        return result

    text = str(value).strip()
    upper = text.upper()
    currency = "INR"
    if "$" in text or "USD" in upper:
        currency = "USD"
    elif "€" in text or "EUR" in upper:
        currency = "EUR"
    unit = "LPA" if "LPA" in upper else ("PA" if "PA" in upper else "LPA")

    cleaned = re.sub(r"[₹$€,\s]", " ", text)
    cleaned = re.sub(r"(?i)\b(lpa|pa|inr|usd|eur|rs\.?|rupees?)\b", " ", cleaned)
    nums = re.findall(r"\d+(?:\.\d+)?", cleaned)
    floats: List[float] = []
    for n in nums:
        try:
            floats.append(float(n))
        except ValueError:
            continue

    if not floats:
        return result

    min_v = floats[0]
    max_v = floats[1] if len(floats) > 1 else floats[0]
    if max_v < min_v:
        min_v, max_v = max_v, min_v

    result.update({"min": min_v, "max": max_v, "currency": currency, "unit": unit, "ctc": max_v})
    return result


def normalize_locations(value: Any) -> List[str]:
    """D4 — always store location as a list of city strings."""
    if value is None or value == "":
        return ["Not Specified"]

    if isinstance(value, list):
        cities = [str(item).strip() for item in value if str(item or "").strip()]
        return cities if cities else ["Not Specified"]

    if isinstance(value, str):
        text = value.strip()
        if not text:
            return ["Not Specified"]
        # Prefer comma/semicolon splits for multi-city strings
        if "," in text or ";" in text:
            parts = re.split(r"[,;]", text)
            cities = [p.strip() for p in parts if p.strip()]
            return cities if cities else ["Not Specified"]
        return [text]

    return [str(value).strip()] if str(value).strip() else ["Not Specified"]


def normalize_eligibility_years(criteria: Optional[dict]) -> dict:
    """D5 — canonical field is allowedYears; keep year as alias."""
    if not isinstance(criteria, dict):
        return {}

    out = dict(criteria)
    years = out.get("allowedYears")
    if years is None or years == []:
        years = out.get("year") or []

    if isinstance(years, str):
        years = [y.strip() for y in years.split(",") if y.strip()]
    elif not isinstance(years, list):
        years = []

    normalized = []
    seen = set()
    for y in years:
        canon = canonicalize_year(y)
        if canon and canon not in seen:
            seen.add(canon)
            normalized.append(canon)
    out["allowedYears"] = normalized
    out["year"] = normalized  # alias for older readers
    return out


def canonicalize_year(raw: Any) -> str:
    """Align year labels with FE ACADEMIC_YEARS + student profile variants."""
    value = str(raw or "").strip().lower()
    if not value:
        return ""
    if value in {"1", "1st", "first", "first year", "1st year", "year 1"}:
        return "1st Year"
    if value in {"2", "2nd", "second", "second year", "2nd year", "year 2"}:
        return "2nd Year"
    if value in {"3", "3rd", "third", "third year", "3rd year", "year 3"}:
        return "3rd Year"
    if value in {"4", "4th", "final", "final year", "4th year", "year 4"}:
        return "Final Year"
    # Already canonical display labels
    for label in ("1st Year", "2nd Year", "3rd Year", "Final Year"):
        if value == label.lower():
            return label
    return str(raw).strip()


def canonicalize_branch_code(raw: Any) -> str:
    if not raw:
        return ""
    code = str(raw).strip().upper()
    if code in {"__ALL__", "ALL", "ALL BRANCHES"}:
        return ""
    # CSM and AIML are separate branches — do not alias
    return code


def normalize_eligibility_criteria(criteria: Optional[Any]) -> dict:
    """
    Canonical eligibility shape for persist + API responses.
    - branches: code list; empty = all branches
    - minCGPA (and mirrored minCgpa)
    - allowedYears / year aliases (canonical labels)
    - genderEligibility: list; empty = all genders
    - maxBacklogs / maxActiveBacklogs as int or None
    """
    if criteria is None:
        return {
            "branches": [],
            "minCGPA": None,
            "minCgpa": None,
            "allowedYears": [],
            "year": [],
            "maxBacklogs": None,
            "genderEligibility": [],
        }
    if isinstance(criteria, str):
        return {
            "branches": [],
            "minCGPA": None,
            "minCgpa": None,
            "allowedYears": [],
            "year": [],
            "maxBacklogs": None,
            "genderEligibility": [],
        }
    if not isinstance(criteria, dict):
        return {}

    out = dict(criteria)

    # Branches
    branches = out.get("branches")
    if isinstance(branches, str):
        branches = [b.strip() for b in branches.split(",") if b.strip()]
    elif not isinstance(branches, list):
        branches = []
    if any(str(b).strip().upper() in {"__ALL__", "ALL", "ALL BRANCHES"} for b in branches):
        branches = []
    else:
        seen = set()
        normalized_branches: List[str] = []
        for b in branches:
            code = canonicalize_branch_code(b)
            if code and code not in seen:
                seen.add(code)
                normalized_branches.append(code)
        branches = normalized_branches
    out["branches"] = branches

    # CGPA — prefer minCGPA, keep minCgpa in sync
    raw_cgpa = out.get("minCGPA", out.get("minCgpa", out.get("cgpa")))
    min_cgpa = None
    if raw_cgpa is not None and raw_cgpa != "":
        try:
            min_cgpa = float(raw_cgpa)
        except (TypeError, ValueError):
            min_cgpa = None
    out["minCGPA"] = min_cgpa
    out["minCgpa"] = min_cgpa

    # Backlogs
    for key in ("maxBacklogs", "maxActiveBacklogs"):
        raw = out.get(key)
        if raw is None or raw == "":
            out[key] = None
        else:
            try:
                out[key] = int(raw)
            except (TypeError, ValueError):
                out[key] = None

    # Gender
    ge = out.get("genderEligibility")
    if ge is None or ge == "" or (isinstance(ge, str) and ge.strip().lower() == "all"):
        out["genderEligibility"] = []
    elif isinstance(ge, str):
        out["genderEligibility"] = [s.strip() for s in ge.split(",") if s.strip() and s.strip().lower() != "all"]
    elif isinstance(ge, list):
        out["genderEligibility"] = [
            str(x).strip() for x in ge if str(x or "").strip() and str(x).strip().lower() != "all"
        ]
    else:
        out["genderEligibility"] = []

    return normalize_eligibility_years(out)
