from pydantic import BaseModel, Field


class TrackPointOut(BaseModel):
    lon: float
    lat: float
    ele: float = 0.0
    time: str | None = None
    dist: float = 0.0
    gradient: float = 0.0
    speed: float = 0.0


class RideDiagnostics(BaseModel):
    has_elevation: bool = False
    has_timestamps: bool = False
    point_count: int = 0
    elevation_values: int = 0


class RideSummaryOut(BaseModel):
    total_distance: float = 0
    total_elevation_gain: float = 0
    total_elevation_loss: float = 0
    max_elevation: float = 0
    min_elevation: float = 0
    avg_speed: float = 0
    max_speed: float = 0
    moving_time: float = 0
    total_time: float = 0
    start_time: str | None = None
    end_time: str | None = None
    point_count: int = 0


class RideListItem(BaseModel):
    id: str = Field(alias="_id")
    name: str
    filename: str
    uploaded_at: str
    summary: RideSummaryOut
    diagnostics: RideDiagnostics = RideDiagnostics()

    class Config:
        populate_by_name = True
        by_alias = True


class RideDetail(BaseModel):
    id: str = Field(alias="_id")
    name: str
    filename: str
    uploaded_at: str
    summary: RideSummaryOut
    diagnostics: RideDiagnostics = RideDiagnostics()
    track_points: list[TrackPointOut] = []

    class Config:
        populate_by_name = True
        by_alias = True


class RideListResponse(BaseModel):
    items: list[RideListItem]
    total: int


class GradientSegmentOut(BaseModel):
    start_dist: float
    end_dist: float
    avg_gradient: float
    color: str
    start_idx: int
    end_idx: int


class ElevationPoint(BaseModel):
    dist: float
    ele: float


class SpeedPoint(BaseModel):
    dist: float
    speed: float


class RideAnalyticsOut(BaseModel):
    gradient_segments: list[GradientSegmentOut] = []
    elevation_profile: list[ElevationPoint] = []
    speed_profile: list[SpeedPoint] = []


