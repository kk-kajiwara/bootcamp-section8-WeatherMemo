from pydantic import BaseModel, Field

class WeatherOut(BaseModel):
    location: str = Field(..., description="地名（q指定時はAPIの一致名、lat/lon指定時は 'Lat/Lon'）")
    lat: float
    lon: float
    wmoCode: int
    summaryJa: str
    summaryPika: str
    temperatureC: float | None = Field(None, description="摂氏気温（取得できれば）")
