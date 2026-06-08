export interface TrackPoint {
  lon: number;
  lat: number;
  ele: number;
  time: string;
  dist: number;
  gradient: number;
  speed: number;
}

export interface RideDiagnostics {
  has_elevation: boolean;
  has_timestamps: boolean;
  point_count: number;
  elevation_values: number;
}

export interface RideSummary {
  total_distance: number;
  total_elevation_gain: number;
  total_elevation_loss: number;
  max_elevation: number;
  min_elevation: number;
  avg_speed: number;
  max_speed: number;
  moving_time: number;
  total_time: number;
  start_time: string;
  end_time: string;
  point_count: number;
}

export interface Ride {
  _id: string;
  name: string;
  filename: string;
  uploaded_at: string;
  summary: RideSummary;
  diagnostics: RideDiagnostics;
  track_points: TrackPoint[];
}

export interface RideListItem {
  _id: string;
  name: string;
  filename: string;
  uploaded_at: string;
  summary: RideSummary;
  diagnostics: RideDiagnostics;
}

export interface GradientSegment {
  start_dist: number;
  end_dist: number;
  avg_gradient: number;
  color: string;
  start_idx: number;
  end_idx: number;
}

export interface RideAnalytics {
  gradient_segments: GradientSegment[];
  elevation_profile: { dist: number; ele: number }[];
  speed_profile: { dist: number; speed: number }[];
}
