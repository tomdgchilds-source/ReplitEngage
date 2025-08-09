import { useEffect, useRef, useState } from "react";
import { Loader } from "@googlemaps/js-api-loader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MapPin } from "lucide-react";

interface GoogleMapSelectorProps {
  onLocationSelect: (location: { address: string; lat: number; lng: number }) => void;
  selectedLocation?: { address: string; lat: number; lng: number } | null;
  className?: string;
}

export function GoogleMapSelector({ onLocationSelect, selectedLocation, className }: GoogleMapSelectorProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<any>(null);
  const [marker, setMarker] = useState<any>(null);
  const [geocoder, setGeocoder] = useState<any>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [coordinateInput, setCoordinateInput] = useState("");

  useEffect(() => {
    const initMap = async () => {
      try {
        const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
        
        if (!GOOGLE_MAPS_API_KEY) {
          setError("Google Maps is not configured. Use the coordinate input below or contact support to enable map functionality.");
          return;
        }

        const loader = new Loader({
          apiKey: GOOGLE_MAPS_API_KEY,
          version: "weekly",
          libraries: ["places"]
        });

        const google = await loader.load();
        
        if (!mapRef.current) return;

        // Default location (Dubai, UAE)
        const defaultLocation = { lat: 25.2048, lng: 55.2708 };
        
        const mapInstance = new google.maps.Map(mapRef.current, {
          zoom: 11,
          center: selectedLocation || defaultLocation,
          mapTypeId: google.maps.MapTypeId.SATELLITE,
          streetViewControl: false,
          mapTypeControl: true,
          fullscreenControl: false,
        });

        const geocoderInstance = new google.maps.Geocoder();
        setGeocoder(geocoderInstance);

        // Create marker
        const markerInstance = new google.maps.Marker({
          position: selectedLocation || defaultLocation,
          map: mapInstance,
          draggable: true,
          title: "Delivery Location"
        });

        // Handle map clicks
        mapInstance.addListener("click", async (e: any) => {
          if (e.latLng) {
            const lat = e.latLng.lat();
            const lng = e.latLng.lng();
            
            markerInstance.setPosition({ lat, lng });
            
            // Geocode the position to get address
            try {
              const response = await geocoderInstance.geocode({ location: { lat, lng } });
              if (response.results[0]) {
                const address = response.results[0].formatted_address;
                onLocationSelect({ address, lat, lng });
              }
            } catch (error) {
              console.error("Geocoding failed:", error);
              onLocationSelect({ address: `${lat.toFixed(6)}, ${lng.toFixed(6)}`, lat, lng });
            }
          }
        });

        // Handle marker drag
        markerInstance.addListener("dragend", async () => {
          const position = markerInstance.getPosition();
          if (position) {
            const lat = position.lat();
            const lng = position.lng();
            
            try {
              const response = await geocoderInstance.geocode({ location: { lat, lng } });
              if (response.results[0]) {
                const address = response.results[0].formatted_address;
                onLocationSelect({ address, lat, lng });
              }
            } catch (error) {
              console.error("Geocoding failed:", error);
              onLocationSelect({ address: `${lat.toFixed(6)}, ${lng.toFixed(6)}`, lat, lng });
            }
          }
        });

        setMap(mapInstance);
        setMarker(markerInstance);
        setIsLoaded(true);

      } catch (error) {
        console.error("Error loading Google Maps:", error);
        setError("Failed to load Google Maps. Use coordinate input below or check your internet connection.");
      }
    };

    initMap();
  }, [onLocationSelect]);

  // Update marker position when selectedLocation changes
  useEffect(() => {
    if (marker && selectedLocation && map) {
      const position = { lat: selectedLocation.lat, lng: selectedLocation.lng };
      marker.setPosition(position);
      map.setCenter(position);
    }
  }, [selectedLocation, marker, map]);

  const handleCoordinateSubmit = () => {
    const coords = coordinateInput.trim();
    if (!coords) return;

    // Parse coordinates in various formats
    let lat: number, lng: number;
    
    // Try comma-separated format: "25.2048, 55.2708"
    if (coords.includes(',')) {
      const [latStr, lngStr] = coords.split(',').map(s => s.trim());
      lat = parseFloat(latStr);
      lng = parseFloat(lngStr);
    } else {
      // Try space-separated format: "25.2048 55.2708"
      const [latStr, lngStr] = coords.split(/\s+/);
      lat = parseFloat(latStr);
      lng = parseFloat(lngStr);
    }

    if (!isNaN(lat) && !isNaN(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
      const address = `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
      onLocationSelect({ address, lat, lng });
      setCoordinateInput("");
    } else {
      alert("Please enter valid coordinates (e.g., 25.2048, 55.2708)");
    }
  };

  return (
    <div className={`${className || ""} space-y-3`}>
      {/* Coordinate input fallback */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium">Enter Coordinates</span>
        </div>
        <div className="flex gap-2">
          <Input
            value={coordinateInput}
            onChange={(e) => setCoordinateInput(e.target.value)}
            placeholder="25.2048, 55.2708 (lat, lng)"
            className="flex-1"
            onKeyPress={(e) => e.key === 'Enter' && handleCoordinateSubmit()}
          />
          <Button onClick={handleCoordinateSubmit} size="sm" variant="outline">
            Set
          </Button>
        </div>
      </div>

      {/* Google Map or error message */}
      {error ? (
        <div className="p-4 border rounded-lg bg-muted">
          <p className="text-sm text-muted-foreground text-center">{error}</p>
        </div>
      ) : (
        <div className="relative">
          <div 
            ref={mapRef} 
            className="w-full h-64 rounded-lg border"
            style={{ minHeight: "250px" }}
          />
          {!isLoaded && (
            <div className="absolute inset-0 flex items-center justify-center bg-muted rounded-lg">
              <p className="text-sm text-muted-foreground">Loading map...</p>
            </div>
          )}
          {isLoaded && (
            <p className="text-xs text-muted-foreground mt-2 text-center">
              Click on the map or drag the marker to select delivery location
            </p>
          )}
        </div>
      )}

      {selectedLocation && (
        <div className="text-sm bg-muted p-2 rounded">
          <strong>Selected Location:</strong><br />
          {selectedLocation.address}
        </div>
      )}
    </div>
  );
}