/**
 * Pudo locker integration — replace `fetchLiveLockers` with real Pudo API calls
 * when credentials are available. Shape matches what the booking UI expects.
 */

export type PudoLocker = {
  id: string;
  name: string;
  address: string;
  city: string;
  lat: number;
  lng: number;
};

/** Mock lockers around Gauteng for development and demos */
const MOCK_LOCKERS: PudoLocker[] = [
  {
    id: "pudo-jhb-sandton-1",
    name: "Sandton City",
    address: "Sandton Dr, Sandhurst",
    city: "Johannesburg",
    lat: -26.1076,
    lng: 28.0567,
  },
  {
    id: "pudo-jhb-rosebank-1",
    name: "Rosebank Mall",
    address: "50 Bath Ave, Rosebank",
    city: "Johannesburg",
    lat: -26.1443,
    lng: 28.0436,
  },
  {
    id: "pudo-cpt-waterfront-1",
    name: "V&A Waterfront",
    address: "Victoria Rd, Waterfront",
    city: "Cape Town",
    lat: -33.9036,
    lng: 18.4208,
  },
  {
    id: "pudo-dbn-gateway-1",
    name: "Gateway Theatre",
    address: "1 Palm Blvd, Umhlanga",
    city: "Durban",
    lat: -29.7253,
    lng: 31.0778,
  },
];

export async function fetchLockers(_query?: { city?: string }): Promise<PudoLocker[]> {
  const useMock = process.env.PUDO_API_BASE_URL == null || process.env.PUDO_API_BASE_URL === "";
  if (useMock) {
    await new Promise((r) => setTimeout(r, 120));
    let list = [...MOCK_LOCKERS];
    if (_query?.city) {
      const q = _query.city.toLowerCase();
      list = list.filter((l) => l.city.toLowerCase().includes(q));
    }
    return list;
  }

  // Placeholder: real integration
  const res = await fetch(`${process.env.PUDO_API_BASE_URL}/lockers`, {
    headers: {
      Authorization: `Bearer ${process.env.PUDO_API_TOKEN ?? ""}`,
    },
    next: { revalidate: 300 },
  });
  if (!res.ok) throw new Error("Pudo API error");
  return (await res.json()) as PudoLocker[];
}

export async function createLockerReservation(
  lockerId: string,
  orderId?: string,
): Promise<{ qrPayload: string; pin: string; reservationId?: string }> {
  const useMock = process.env.PUDO_API_BASE_URL == null || process.env.PUDO_API_BASE_URL === "";
  if (useMock) {
    await new Promise((r) => setTimeout(r, 80));
    const pin = String(Math.floor(100000 + Math.random() * 900000));
    return {
      qrPayload: `PUDO:${lockerId}:${pin}:KAMASHOETRA${orderId ? `:${orderId}` : ""}`,
      pin,
      reservationId: `mock_${lockerId}_${Date.now()}`,
    };
  }

  const res = await fetch(`${process.env.PUDO_API_BASE_URL}/reservations`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.PUDO_API_TOKEN ?? ""}`,
    },
    body: JSON.stringify({ lockerId, externalReference: orderId }),
  });
  if (!res.ok) throw new Error("Pudo reservation failed");
  const data = (await res.json()) as {
    qrPayload: string;
    pin: string;
    reservationId?: string;
    id?: string;
  };
  return {
    qrPayload: data.qrPayload,
    pin: data.pin,
    reservationId: data.reservationId ?? data.id,
  };
}
