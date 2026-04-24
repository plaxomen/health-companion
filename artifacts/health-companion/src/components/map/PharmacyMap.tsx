import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { useListPharmacies } from "@workspace/api-client-react";
import L from 'leaflet';

// Fix for default marker icons in React-Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

export default function PharmacyMap() {
  const { data: pharmacies = [] } = useListPharmacies();

  const defaultCenter = [39.8283, -98.5795]; // Center of US
  const center = pharmacies.length > 0 
    ? [pharmacies[0].latitude, pharmacies[0].longitude] 
    : defaultCenter;

  return (
    <MapContainer 
      center={center as [number, number]} 
      zoom={4} 
      style={{ height: '100%', width: '100%' }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {pharmacies.map((pharmacy) => (
        <Marker 
          key={pharmacy.id} 
          position={[pharmacy.latitude, pharmacy.longitude]}
        >
          <Popup>
            <div className="font-sans">
              <h3 className="font-bold text-base">{pharmacy.name}</h3>
              <p className="text-sm mt-1">{pharmacy.address}</p>
              <p className="text-sm">{pharmacy.city}, {pharmacy.state} {pharmacy.zip}</p>
              <div className="mt-2 text-sm">
                <p><strong>Phone:</strong> {pharmacy.phone}</p>
                <p><strong>Hours:</strong> {pharmacy.hours}</p>
                <p><strong>Accepts Insurance:</strong> {pharmacy.acceptsInsurance ? 'Yes' : 'No'}</p>
              </div>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
