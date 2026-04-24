import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import { useListPharmacies } from "@workspace/api-client-react";
import L from "leaflet";
import { useEffect } from "react";

delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)[
  "_getIconUrl"
];
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

function FlyToCenter({
  lat,
  lng,
}: {
  lat: number | null;
  lng: number | null;
}) {
  const map = useMap();
  useEffect(() => {
    if (lat !== null && lng !== null) {
      map.flyTo([lat, lng], 15, { animate: true, duration: 0.8 });
    }
  }, [lat, lng, map]);
  return null;
}

interface PharmacyMapProps {
  search: string;
  focusedPharmacyId: number | null;
}

export default function PharmacyMap({
  search,
  focusedPharmacyId,
}: PharmacyMapProps) {
  const { data: pharmacies = [] } = useListPharmacies({ search: search || undefined });

  const focused = pharmacies.find((p) => p.id === focusedPharmacyId);
  const defaultCenter: [number, number] = [40.7128, -74.006];
  const center: [number, number] =
    pharmacies.length > 0
      ? [pharmacies[0].latitude, pharmacies[0].longitude]
      : defaultCenter;

  return (
    <MapContainer
      center={center}
      zoom={12}
      style={{ height: "100%", width: "100%" }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <FlyToCenter
        lat={focused?.latitude ?? null}
        lng={focused?.longitude ?? null}
      />
      {pharmacies.map((pharmacy) => (
        <Marker
          key={pharmacy.id}
          position={[pharmacy.latitude, pharmacy.longitude]}
        >
          <Popup>
            <div className="font-sans min-w-[180px]">
              <h3 className="font-bold text-base">{pharmacy.name}</h3>
              <p className="text-sm mt-1">{pharmacy.address}</p>
              <p className="text-sm">
                {pharmacy.city}, {pharmacy.state} {pharmacy.zip}
              </p>
              <div className="mt-2 text-sm space-y-0.5">
                <p>
                  <strong>Phone:</strong> {pharmacy.phone}
                </p>
                {pharmacy.hours && (
                  <p>
                    <strong>Hours:</strong> {pharmacy.hours}
                  </p>
                )}
                <p>
                  <strong>Insurance:</strong>{" "}
                  {pharmacy.acceptsInsurance ? "Accepted" : "Not accepted"}
                </p>
              </div>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
