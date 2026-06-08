import type { Ride, RideListItem, RideAnalytics } from '../types/ride';

const BASE_URL = '/api/rides';

export async function uploadRide(file: File): Promise<RideListItem> {
  const formData = new FormData();
  formData.append('file', file);

  const res = await fetch(`${BASE_URL}/upload`, {
    method: 'POST',
    body: formData,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Upload failed' }));
    throw new Error(err.detail || 'Upload failed');
  }

  return res.json();
}

export async function getRides(page = 1, pageSize = 20): Promise<{ items: RideListItem[]; total: number }> {
  const res = await fetch(`${BASE_URL}?page=${page}&page_size=${pageSize}`);

  if (!res.ok) {
    throw new Error('Failed to fetch rides');
  }

  return res.json();
}

export async function getRideDetail(id: string): Promise<Ride> {
  const res = await fetch(`${BASE_URL}/${id}`);

  if (!res.ok) {
    throw new Error('Failed to fetch ride detail');
  }

  return res.json();
}

export async function deleteRide(id: string): Promise<void> {
  const res = await fetch(`${BASE_URL}/${id}`, { method: 'DELETE' });

  if (!res.ok) {
    throw new Error('Failed to delete ride');
  }
}

export async function getRideAnalytics(id: string): Promise<RideAnalytics> {
  const res = await fetch(`${BASE_URL}/${id}/analytics`);

  if (!res.ok) {
    throw new Error('Failed to fetch analytics');
  }

  return res.json();
}
