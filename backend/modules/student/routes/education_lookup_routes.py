from fastapi import APIRouter, Query
import httpx
from urllib.parse import quote_plus

from shared.core.config import settings

router = APIRouter(prefix="/education-lookup", tags=["Education Lookup"])


def _normalize_text(item):
    if isinstance(item, str):
        return item.strip()
    if isinstance(item, dict):
        for key in ("name", "college", "university", "institution", "board", "school"):
            value = item.get(key)
            if value:
                return str(value).strip()
    return ""


def _unique(values):
    seen = set()
    result = []
    for value in values:
        text = str(value).strip()
        if text and text not in seen:
            seen.add(text)
            result.append(text)
    return result


async def _fetch_json(url: str):
    async with httpx.AsyncClient(timeout=12.0) as client:
        response = await client.get(url)
        response.raise_for_status()
        return response.json()


async def _fetch_from_configured_api(term: str, lookup_type: str):
    if not settings.EDUCATION_LOOKUP_API_URL:
        return []

    url = httpx.URL(settings.EDUCATION_LOOKUP_API_URL).copy_add_param("q", term)
    url = url.copy_add_param("type", lookup_type)
    data = await _fetch_json(str(url))
    items = data if isinstance(data, list) else data.get("results", []) if isinstance(data, dict) else []
    return [_normalize_text(item) for item in items if _normalize_text(item)]


async def _fetch_from_data_gov(term: str, resource_id: str):
    if not settings.DATA_GOV_API_KEY or not resource_id:
        return []

    url = httpx.URL(f"https://api.data.gov.in/resource/{resource_id}")
    url = url.copy_add_param("api-key", settings.DATA_GOV_API_KEY)
    url = url.copy_add_param("format", "json")
    url = url.copy_add_param("limit", "50")
    url = url.copy_add_param("offset", "0")
    data = await _fetch_json(str(url))
    records = data.get("records", []) if isinstance(data, dict) else []
    results = []
    for record in records:
      text = _normalize_text(record)
      if text and term.lower() in text.lower():
          results.append(text)
      elif isinstance(record, dict):
          for value in record.values():
              value_text = str(value).strip()
              if value_text and term.lower() in value_text.lower():
                  results.append(value_text)
                  break
    return _unique(results)


async def _fetch_boards(lookup_type: str, term: str):
    if settings.EDUCATION_LOOKUP_API_URL:
        results = await _fetch_from_configured_api(term, lookup_type)
        if results:
            return results

    if settings.DATA_GOV_SCHOOL_RESOURCE_ID and settings.DATA_GOV_API_KEY:
        results = await _fetch_from_data_gov(term, settings.DATA_GOV_SCHOOL_RESOURCE_ID)
        if results:
            return results

    return []


async def _fetch_institutions(term: str):
    if settings.EDUCATION_LOOKUP_API_URL:
        results = await _fetch_from_configured_api(term, "institutions")
        if results:
            return results

    if settings.DATA_GOV_COLLEGE_RESOURCE_ID and settings.DATA_GOV_API_KEY:
        results = await _fetch_from_data_gov(term, settings.DATA_GOV_COLLEGE_RESOURCE_ID)
        if results:
            return results

    if settings.EDUCATION_LOOKUP_PROVIDER in {"official_or_public_live", "public_live", "public"} and not settings.EDUCATION_LOOKUP_REQUIRE_OFFICIAL_ONLY:
        safe_term = quote_plus(term)
        data = await _fetch_json(f"https://universities.hipolabs.com/search?country=India&name={safe_term}")
        return _unique([_normalize_text(item) for item in data if _normalize_text(item)])

    return []


@router.get("")
async def search_education_lookup(
    q: str = Query("", min_length=0),
    type: str = Query("institutions"),
):
    term = q.strip()
    if len(term) < 2:
        return []

    lookup_type = (type or "institutions").strip().lower()
    if lookup_type == "boards":
        return (await _fetch_boards(lookup_type, term))[:12]

    return (await _fetch_institutions(term))[:12]