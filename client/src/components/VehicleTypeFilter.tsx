import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Truck, Package, ShoppingCart, AlertCircle } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { Skeleton } from '@/components/ui/skeleton';

interface VehicleType {
  id: string;
  name: string;
  category: string;
  description: string;
  weightMin: string;
  weightMax: string;
  weightTypical: string;
  maxSpeed: number;
  capacityMin: number;
  capacityMax: number;
  iconUrl?: string;
  hexColor?: string;
  sortOrder: number;
}

interface VehicleTypeFilterProps {
  selectedVehicleTypes: string[];
  onVehicleTypesChange: (vehicleTypes: string[]) => void;
  compact?: boolean;
}

const defaultIcons: Record<string, React.ReactNode> = {
  forklift: <Truck className="w-8 h-8" />,
  pedestrian: <ShoppingCart className="w-8 h-8" />,
  order_picker: <Package className="w-8 h-8" />,
  default: <Truck className="w-8 h-8" />
};

export function VehicleTypeFilter({ 
  selectedVehicleTypes, 
  onVehicleTypesChange,
  compact = false 
}: VehicleTypeFilterProps) {
  const { data: vehicleTypes, isLoading, error } = useQuery<VehicleType[]>({
    queryKey: ['/api/vehicle-types'],
    queryFn: async () => {
      const response = await fetch('/api/vehicle-types');
      if (!response.ok) throw new Error('Failed to fetch vehicle types');
      return response.json();
    }
  });

  const handleVehicleToggle = (vehicleId: string) => {
    if (selectedVehicleTypes.includes(vehicleId)) {
      onVehicleTypesChange(selectedVehicleTypes.filter(id => id !== vehicleId));
    } else {
      onVehicleTypesChange([...selectedVehicleTypes, vehicleId]);
    }
  };

  const formatWeight = (weight: string) => {
    const weightNum = parseFloat(weight);
    if (weightNum >= 1000) {
      return `${(weightNum / 1000).toFixed(1)}t`;
    }
    return `${weightNum}kg`;
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {[...Array(5)].map((_, i) => (
          <Skeleton key={i} className="h-32" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
        <AlertCircle className="w-4 h-4" />
        <span>Failed to load vehicle types</span>
      </div>
    );
  }

  const sortedVehicleTypes = vehicleTypes?.sort((a, b) => a.sortOrder - b.sortOrder) || [];

  if (compact) {
    return (
      <div className="flex flex-wrap gap-2">
        {sortedVehicleTypes.map((vehicle) => (
          <label
            key={vehicle.id}
            className="flex items-center gap-2 cursor-pointer"
          >
            <Checkbox
              checked={selectedVehicleTypes.includes(vehicle.id)}
              onCheckedChange={() => handleVehicleToggle(vehicle.id)}
              className="data-[state=checked]:bg-[#FFC72C] data-[state=checked]:border-[#FFC72C]"
            />
            <span className="text-sm">{vehicle.name}</span>
          </label>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">Filter by Vehicle Type</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {sortedVehicleTypes.map((vehicle) => {
          const isSelected = selectedVehicleTypes.includes(vehicle.id);
          const Icon = defaultIcons[vehicle.category] || defaultIcons.default;
          
          return (
            <Card
              key={vehicle.id}
              className={`
                relative p-4 cursor-pointer transition-all duration-200
                ${isSelected 
                  ? 'ring-2 ring-[#FFC72C] bg-[#FFC72C]/10 dark:bg-[#FFC72C]/5' 
                  : 'hover:shadow-lg hover:scale-105'
                }
              `}
              onClick={() => handleVehicleToggle(vehicle.id)}
              data-testid={`vehicle-filter-${vehicle.id}`}
            >
              <div className="absolute top-2 right-2">
                <Checkbox
                  checked={isSelected}
                  className="data-[state=checked]:bg-[#FFC72C] data-[state=checked]:border-[#FFC72C]"
                  onClick={(e) => e.stopPropagation()}
                />
              </div>
              
              <div className="flex flex-col items-center text-center space-y-2">
                <div 
                  className="p-3 rounded-lg"
                  style={{ backgroundColor: vehicle.hexColor ? `${vehicle.hexColor}20` : '#FFC72C20' }}
                >
                  {Icon}
                </div>
                
                <h4 className="text-sm font-medium line-clamp-2">{vehicle.name}</h4>
                
                <div className="flex flex-col items-center gap-1">
                  <Badge variant="secondary" className="text-xs">
                    {formatWeight(vehicle.weightMin)} - {formatWeight(vehicle.weightMax)}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    Max {vehicle.maxSpeed} km/h
                  </span>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
      
      {selectedVehicleTypes.length > 0 && (
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">
            {selectedVehicleTypes.length} vehicle type{selectedVehicleTypes.length !== 1 ? 's' : ''} selected
          </span>
          <button
            onClick={() => onVehicleTypesChange([])}
            className="text-sm text-[#FFC72C] hover:text-[#FFC72C]/80 font-medium"
          >
            Clear all
          </button>
        </div>
      )}
    </div>
  );
}