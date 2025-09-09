import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, ChevronDown, ChevronUp, Search, Truck, Users, Package, Warehouse } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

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
  isPopular?: boolean;
}

interface VehicleTypeFilterProps {
  selectedVehicleTypes: string[];
  onVehicleTypesChange: (vehicleTypes: string[]) => void;
  compact?: boolean;
}

// Icon mapping for vehicle categories
const categoryIcons: Record<string, React.ReactNode> = {
  'pedestrian': <Users className="w-6 h-6 text-gray-600" />,
  'forklift': <Truck className="w-6 h-6 text-gray-600" />,
  'pallet': <Package className="w-6 h-6 text-gray-600" />,
  'warehouse': <Warehouse className="w-6 h-6 text-gray-600" />,
  'default': <Truck className="w-6 h-6 text-gray-600" />
};

export function VehicleTypeFilter({ 
  selectedVehicleTypes, 
  onVehicleTypesChange,
  compact = false 
}: VehicleTypeFilterProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [showAll, setShowAll] = useState(false);
  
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

  const getCategoryIcon = (vehicleName: string, category?: string) => {
    const nameLower = vehicleName.toLowerCase();
    if (nameLower.includes('pedestrian')) return categoryIcons.pedestrian;
    if (nameLower.includes('pallet')) return categoryIcons.pallet;
    if (nameLower.includes('forklift') || nameLower.includes('counterbalance')) return categoryIcons.forklift;
    return categoryIcons.default;
  };

  if (isLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-5 gap-3">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-20" />
          ))}
        </div>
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

  // Sort vehicles by weight (lowest to highest)
  const sortedVehicleTypes = vehicleTypes?.sort((a, b) => {
    const weightA = parseFloat(a.weightTypical);
    const weightB = parseFloat(b.weightTypical);
    return weightA - weightB;
  }) || [];
  
  // Filter vehicles based on search term
  const filteredVehicles = sortedVehicleTypes.filter(vehicle => 
    vehicle.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    vehicle.category.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  // Separate popular and other vehicles
  const popularVehicles = filteredVehicles.filter(v => v.isPopular);
  const otherVehicles = filteredVehicles.filter(v => !v.isPopular);
  
  // Determine which vehicles to show
  const visiblePopularVehicles = popularVehicles;
  const visibleOtherVehicles = showAll ? otherVehicles : [];
  const hasMoreVehicles = otherVehicles.length > 0;

  if (compact) {
    return (
      <div className="flex flex-wrap gap-2">
        {filteredVehicles.slice(0, 5).map((vehicle) => (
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

  const VehicleCard = ({ vehicle, isLarge = false }: { vehicle: VehicleType; isLarge?: boolean }) => {
    const isSelected = selectedVehicleTypes.includes(vehicle.id);
    const [imageError, setImageError] = useState(false);
    
    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Card
              className={`
                relative cursor-pointer transition-all duration-200 overflow-hidden group
                ${isLarge ? 'p-3' : 'p-2'}
                ${isSelected 
                  ? 'ring-2 ring-[#FFC72C] bg-[#FFC72C]/10 dark:bg-[#FFC72C]/5' 
                  : 'hover:shadow-lg hover:scale-105'
                }
              `}
              onClick={() => handleVehicleToggle(vehicle.id)}
              data-testid={`vehicle-filter-${vehicle.id}`}
            >
              <div className="absolute top-1 right-1 z-10">
                <Checkbox
                  checked={isSelected}
                  className="data-[state=checked]:bg-[#FFC72C] data-[state=checked]:border-[#FFC72C] h-4 w-4"
                  onClick={(e) => e.stopPropagation()}
                />
              </div>
              
              <div className="flex flex-col items-center justify-center">
                {/* Vehicle image or icon */}
                <div className={`w-full ${isLarge ? 'h-16' : 'h-14'} relative bg-white dark:bg-gray-900 rounded flex items-center justify-center p-2`}>
                  {vehicle.iconUrl && !imageError ? (
                    <img
                      src={vehicle.iconUrl}
                      alt={vehicle.name}
                      className="max-w-full max-h-full object-contain"
                      loading="lazy"
                      onError={() => setImageError(true)}
                      style={{ imageRendering: 'crisp-edges' }}
                    />
                  ) : (
                    getCategoryIcon(vehicle.name, vehicle.category)
                  )}
                </div>
                
                {/* Weight badge only - no text unless hovering */}
                <Badge variant="secondary" className="text-[10px] px-1.5 py-0.5 mt-2">
                  {formatWeight(vehicle.weightTypical)}
                </Badge>
              </div>
            </Card>
          </TooltipTrigger>
          <TooltipContent>
            <div className="text-center">
              <p className="font-medium">{vehicle.name}</p>
              <p className="text-xs text-muted-foreground">
                {formatWeight(vehicle.weightMin)} - {formatWeight(vehicle.weightMax)}
              </p>
              <p className="text-xs text-muted-foreground">
                Max {vehicle.maxSpeed} km/h
              </p>
            </div>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Filter by Vehicle Type</h3>
        {filteredVehicles.length > 0 && (
          <span className="text-sm text-muted-foreground">
            {filteredVehicles.length} vehicles available
          </span>
        )}
      </div>
      
      {/* Search bar - only show if there are many vehicles */}
      {sortedVehicleTypes.length > 10 && (
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            placeholder="Search vehicle types..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 h-9"
          />
        </div>
      )}
      
      {/* Popular vehicles section */}
      {visiblePopularVehicles.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-sm font-medium text-muted-foreground">Most Popular</h4>
          <div className="grid grid-cols-5 gap-3">
            {visiblePopularVehicles.map((vehicle) => (
              <VehicleCard key={vehicle.id} vehicle={vehicle} isLarge={true} />
            ))}
          </div>
        </div>
      )}
      
      {/* Expandable section for other vehicles */}
      {showAll && visibleOtherVehicles.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-sm font-medium text-muted-foreground">All Other Vehicles</h4>
          <div className="grid grid-cols-6 sm:grid-cols-8 md:grid-cols-10 gap-2">
            {visibleOtherVehicles.map((vehicle) => (
              <VehicleCard key={vehicle.id} vehicle={vehicle} isLarge={false} />
            ))}
          </div>
        </div>
      )}
      
      {/* Show more/less button */}
      {hasMoreVehicles && !searchTerm && (
        <Button
          variant="outline"
          size="sm"
          className="w-full"
          onClick={() => setShowAll(!showAll)}
        >
          {showAll ? (
            <>
              <ChevronUp className="h-4 w-4 mr-2" />
              Show less
            </>
          ) : (
            <>
              <ChevronDown className="h-4 w-4 mr-2" />
              Show all {otherVehicles.length} other vehicles
            </>
          )}
        </Button>
      )}
      
      {selectedVehicleTypes.length > 0 && (
        <div className="flex items-center justify-between pt-2 border-t">
          <span className="text-sm text-muted-foreground">
            {selectedVehicleTypes.length} vehicle{selectedVehicleTypes.length !== 1 ? 's' : ''} selected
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