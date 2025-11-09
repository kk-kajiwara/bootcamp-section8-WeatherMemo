# app/api/weather.py
from __future__ import annotations

from typing import Dict, List, Optional
import httpx
from fastapi import APIRouter, HTTPException, Query

router = APIRouter(prefix="/weather", tags=["weather"])

OPEN_METEO = "https://api.open-meteo.com/v1/forecast"

# ===== デフォルト（東京駅付近） =====
DEFAULT_LAT = 35.681236
DEFAULT_LON = 139.767125
DEFAULT_TZ = "Asia/Tokyo"

# ===== WMO -> 表示文（超簡易） =====
_WMO: Dict[int, tuple[str, str]] = {
    0: ("快晴", "ピカピカ〜♪ ピッピカチュウ！"),
    1: ("晴れ", "ピカピカ〜♪"),
    2: ("晴れ時々くもり", "ピカ…ピ？（くもり〜）"),
    3: ("くもり", "ピカ…ピ？（くもり〜）"),
    45: ("霧", "ピ…カ…（きり…）"),
    48: ("霧", "ピ…カ…（きり…）"),
    51: ("霧雨(弱)", "ピカ…チュウ…（あめ…）"),
    53: ("霧雨(中)", "ピカ…チュウ…"),
    55: ("霧雨(強)", "ピカ…チュウ…"),
    56: ("着氷性霧雨(弱)", "ピカ…チュウ…"),
    57: ("着氷性霧雨(強)", "ピカ…チュウ…"),
    61: ("雨(弱)", "ピカ…チュウ…"),
    63: ("雨(中)", "ピカ…チュウ…"),
    65: ("雨(強)", "ピカ…チュウ…"),
    66: ("凍雨(弱)", "ピカ…チュウ…"),
    67: ("凍雨(強)", "ピカ…チュウ…"),
    71: ("雪(弱)", "ピカピ！ピカ！（ゆき！）"),
    73: ("雪(中)", "ピカピ！ピカ！"),
    75: ("雪(強)", "ピカピ！ピカ！"),
    77: ("霧雪", "ピカピ！"),
    80: ("にわか雨(弱)", "ピカ…チュウ…"),
    81: ("にわか雨(中)", "ピカ…チュウ…"),
    82: ("にわか雨(強)", "ピカ…チュウ…"),
    85: ("にわか雪(弱)", "ピカピ！"),
    86: ("にわか雪(強)", "ピカピ！"),
    95: ("雷雨", "ピカチュウ⚡️⚡️"),
    96: ("雷雨・雹(弱)", "ピカチュウ⚡️"),
    99: ("雷雨・雹(強)", "ピカチュウ⚡️⚡️"),
}

# ---------- helpers ----------


def _wmo_to_text(wmo: int) -> Dict[str, str]:
    ja, pika = _WMO.get(int(wmo), ("不明", f"ピカ？（wmo:{wmo}）"))
    return {"summaryJa": ja, "summaryPika": pika}


async def _call_open_meteo(lat: float, lon: float, days: int, tz: str) -> Dict:
    """
    Open-Meteo から current と daily（最大全14日）を取得
    """
    params = {
        "latitude": lat,
        "longitude": lon,
        "timezone": tz,
        "current": "temperature_2m,weather_code",
        "daily": "weather_code,temperature_2m_max,temperature_2m_min",
        "forecast_days": max(1, min(days, 14)),
    }
    async with httpx.AsyncClient(timeout=10) as client:
        r = await client.get(OPEN_METEO, params=params)
    if r.status_code != 200:
        raise HTTPException(502, f"Open-Meteo error: {r.status_code}")
    return r.json()


def _build_today(payload: Dict) -> Dict:
    cur = payload.get("current") or {}
    wmo = int(cur.get("weather_code", 0))
    base = {
        "time": cur.get("time"),
        "wmoCode": wmo,
        "temperatureC": cur.get("temperature_2m"),
    }
    base.update(_wmo_to_text(wmo))
    return base


def _build_daily(payload: Dict) -> List[Dict]:
    daily = payload.get("daily") or {}
    dates = daily.get("time") or []
    wmos = daily.get("weather_code") or []
    highs = daily.get("temperature_2m_max") or []
    lows = daily.get("temperature_2m_min") or []
    out: List[Dict] = []
    for i in range(min(len(dates), len(wmos), len(highs), len(lows))):
        wmo = int(wmos[i])
        row = {
            "date": dates[i],
            "wmoCode": wmo,
            "hi": highs[i],
            "lo": lows[i],
        }
        row.update(_wmo_to_text(wmo))
        out.append(row)
    return out


def _location_block(label: Optional[str], lat: float, lon: float, tz: str) -> Dict:
    return {
        "label": label or "",
        "lat": round(float(lat), 5),
        "lon": round(float(lon), 5),
        "timezone": tz,
    }


# ---------- endpoints ----------

@router.get("", summary="Read Weather Bundle (today + weekly + location)")
async def read_weather_bundle(
    lat: Optional[float] = Query(None, description="未指定なら東京を使用"),
    lon: Optional[float] = Query(None, description="未指定なら東京を使用"),
    days: int = Query(7, ge=1, le=14, description="予報日数（1-14）"),
    label: Optional[str] = Query("ニビシティ", description="任意のロケーション名ラベル"),
    tz: str = Query(DEFAULT_TZ, description="IANA timezone"),
):
    """
    今日 + 週間 のセットを返す。ロケーション情報も含む。
    ※フロントが“今日だけのフラット”を期待している場合は /weather/today を使ってください。
    """
    _lat = lat if lat is not None else DEFAULT_LAT
    _lon = lon if lon is not None else DEFAULT_LON
    data = await _call_open_meteo(_lat, _lon, days, tz)
    return {
        "location": _location_block(label, _lat, _lon, tz),
        "today": _build_today(data),
        "daily": _build_daily(data),
    }


@router.get("/weekly", summary="Read Weekly Weather (with location)")
async def read_weather_weekly(
    lat: Optional[float] = Query(None, description="未指定なら東京を使用"),
    lon: Optional[float] = Query(None, description="未指定なら東京を使用"),
    days: int = Query(7, ge=1, le=14, description="予報日数（1-14）"),
    label: Optional[str] = Query("ニビシティ", description="任意のロケーション名ラベル"),
    tz: str = Query(DEFAULT_TZ, description="IANA timezone"),
):
    """
    週間のみ（daily）を返す。ロケーション情報も含む。
    """
    _lat = lat if lat is not None else DEFAULT_LAT
    _lon = lon if lon is not None else DEFAULT_LON
    data = await _call_open_meteo(_lat, _lon, days, tz)
    return {
        "location": _location_block(label, _lat, _lon, tz),
        "daily": _build_daily(data),
    }


@router.get("/today", summary="Read Weather Today (flat response for frontend)")
async def read_weather_today(
    lat: Optional[float] = Query(None, description="未指定なら東京を使用"),
    lon: Optional[float] = Query(None, description="未指定なら東京を使用"),
    label: Optional[str] = Query("ニビシティ🪨", description="任意のロケーション名（表示用）"),
    tz: str = Query(DEFAULT_TZ, description="IANA timezone"),
):
    """
    今日だけを“フラットな形”で返す（既存フロント互換）。
    レスポンス例:
      {
        "summaryPika": "...",
        "summaryJa": "...",
        "location": "Tokyo"
      }
    """
    _lat = lat if lat is not None else DEFAULT_LAT
    _lon = lon if lon is not None else DEFAULT_LON

    data = await _call_open_meteo(_lat, _lon, 1, tz)
    today = _build_today(data)

    return {
        "summaryPika": today["summaryPika"],
        "summaryJa": today["summaryJa"],
        "location": label or f"{_lat:.2f},{_lon:.2f}",
    }
