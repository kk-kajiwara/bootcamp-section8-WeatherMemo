from __future__ import annotations
from typing import Any, Dict, List
import httpx

OPEN_METEO_URL = "https://api.open-meteo.com/v1/forecast"

# WMO -> 日本語ざっくり要約
WMO_JA: Dict[int, str] = {
    0:"快晴",1:"晴れ",2:"晴れ時々くもり",3:"くもり",
    45:"霧",48:"霧氷",
    51:"霧雨(弱)",53:"霧雨(中)",55:"霧雨(強)",
    56:"着氷性霧雨(弱)",57:"着氷性霧雨(強)",
    61:"雨(弱)",63:"雨(中)",65:"雨(強)",
    66:"着氷性雨(弱)",67:"着氷性雨(強)",
    71:"雪(弱)",73:"雪(中)",75:"雪(強)",77:"雪粒",
    80:"にわか雨(弱)",81:"にわか雨(中)",82:"にわか雨(強)",
    85:"にわか雪(弱)",86:"にわか雪(強)",
    95:"雷雨(弱〜中)",96:"雷雨(ひょう小)",99:"雷雨(ひょう大)",
}

def to_pika(wmo: int) -> str:
    if wmo in (0,1): return "ピカピカ〜♪ ピッピカチュウ！"
    if wmo in (2,3,45,48): return "ピカ…ピ？（くもり〜）"
    if wmo in (51,53,55,56,57,61,63,65,66,67,80,81,82): return "ピカ…チュウ…（あめ…）"
    if wmo in (71,73,75,77,85,86): return "ピカピ！ピカ！（ゆき！）"
    if wmo in (95,96,99): return "ピカチュウ⚡️⚡️"
    return "ピカ？"

def decide_label(*, label: str|None, q: str|None, lat: float, lon: float) -> str:
    if label: return label
    if q: return q
    return f"{lat:.2f},{lon:.2f}"

async def get_current_weather(lat: float, lon: float, *, tz: str="Asia/Tokyo") -> Dict[str, Any]:
    params = {"latitude":lat,"longitude":lon,"current":"temperature_2m,weather_code","timezone":tz}
    async with httpx.AsyncClient(timeout=10) as client:
        r = await client.get(OPEN_METEO_URL, params=params)
        r.raise_for_status()
        cur = (r.json() or {}).get("current") or {}
        return {
            "time": cur.get("time"),
            "temperature_2m": cur.get("temperature_2m"),
            "weather_code": cur.get("weather_code"),
        }

async def get_daily_forecast(lat: float, lon: float, *, days:int=7, tz:str="Asia/Tokyo") -> List[Dict[str, Any]]:
    params = {
        "latitude":lat, "longitude":lon,
        "daily":"weather_code,temperature_2m_max,temperature_2m_min",
        "forecast_days":days, "timezone":tz
    }
    async with httpx.AsyncClient(timeout=10) as client:
        r = await client.get(OPEN_METEO_URL, params=params)
        r.raise_for_status()
        js = r.json() or {}
        daily = js.get("daily") or {}
        dates = daily.get("time") or []
        codes = daily.get("weather_code") or []
        highs = daily.get("temperature_2m_max") or []
        lows  = daily.get("temperature_2m_min") or []
        out: List[Dict[str, Any]] = []
        for i in range(min(len(dates), len(codes))):
            code = int(codes[i])
            out.append({
                "date": dates[i],
                "wmoCode": code,
                "hi": highs[i] if i < len(highs) else None,
                "lo": lows[i] if i < len(lows) else None,
                "summaryJa": WMO_JA.get(code, "不明"),
                "summaryPika": to_pika(code),
            })
        return out
