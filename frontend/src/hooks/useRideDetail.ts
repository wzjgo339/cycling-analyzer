import { useEffect, useState } from 'react';
import type { Ride, RideAnalytics } from '../types/ride';
import * as api from '../api/rides';

export function useRideDetail(rideId: string | undefined) {
  const [ride, setRide] = useState<Ride | null>(null);
  const [analytics, setAnalytics] = useState<RideAnalytics | null>(null);
  const [rideLoading, setRideLoading] = useState(true);
  const [analyticsLoading, setAnalyticsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!rideId) {
      setError('No ride ID');
      setRideLoading(false);
      setAnalyticsLoading(false);
      return;
    }

    setRideLoading(true);
    setAnalyticsLoading(true);
    setError(null);

    // Fetch ride detail first so the page can render ASAP
    api.getRideDetail(rideId)
      .then((rideData) => {
        setRide(rideData);
      })
      .catch((e: Error) => {
        setError(e.message);
      })
      .finally(() => {
        setRideLoading(false);
      });

    // Analytics loads independently — charts appear when ready
    api.getRideAnalytics(rideId)
      .then((analyticsData) => {
        setAnalytics(analyticsData);
      })
      .catch(() => {
        // analytics failure is non-critical, don't block the page
      })
      .finally(() => {
        setAnalyticsLoading(false);
      });
  }, [rideId]);

  const refetchRide = async () => {
    if (!rideId) return;
    try {
      const [rideData, analyticsData] = await Promise.all([
        api.getRideDetail(rideId),
        api.getRideAnalytics(rideId),
      ]);
      setRide(rideData);
      setAnalytics(analyticsData);
    } catch (e: any) {
      setError(e.message);
    }
  };

  return { ride, analytics, rideLoading, analyticsLoading, error, refetchRide };
}
