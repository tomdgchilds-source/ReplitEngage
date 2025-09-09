import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Building2, Snowflake, Users, Shield, DoorOpen, Route, AlertCircle } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { Skeleton } from '@/components/ui/skeleton';

interface ApplicationType {
  id: string;
  name: string;
  category: string;
  description: string;
  iconUrl?: string;
  thumbnailUrl?: string;
  hexColor?: string;
  sortOrder: number;
}

interface ApplicationTypeFilterProps {
  selectedApplicationTypes: string[];
  onApplicationTypesChange: (applicationTypes: string[]) => void;
  compact?: boolean;
}

const defaultIcons: Record<string, React.ReactNode> = {
  'Cold Storage': <Snowflake className="w-6 h-6" />,
  'Pedestrian Areas': <Users className="w-6 h-6" />,
  'Column Protection': <Shield className="w-6 h-6" />,
  'Building & Equipment Protection': <Building2 className="w-6 h-6" />,
  'Industrial Door Protection': <DoorOpen className="w-6 h-6" />,
  'Traffic Segregation': <Route className="w-6 h-6" />,
  default: <Building2 className="w-6 h-6" />
};

export function ApplicationTypeFilter({ 
  selectedApplicationTypes, 
  onApplicationTypesChange,
  compact = false 
}: ApplicationTypeFilterProps) {
  const { data: applicationTypes, isLoading, error } = useQuery<ApplicationType[]>({
    queryKey: ['/api/application-types'],
    queryFn: async () => {
      const response = await fetch('/api/application-types');
      if (!response.ok) throw new Error('Failed to fetch application types');
      return response.json();
    }
  });

  const handleApplicationToggle = (applicationId: string) => {
    if (selectedApplicationTypes.includes(applicationId)) {
      onApplicationTypesChange(selectedApplicationTypes.filter(id => id !== applicationId));
    } else {
      onApplicationTypesChange([...selectedApplicationTypes, applicationId]);
    }
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {[...Array(6)].map((_, i) => (
          <Skeleton key={i} className="h-28" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
        <AlertCircle className="w-4 h-4" />
        <span>Failed to load application types</span>
      </div>
    );
  }

  const sortedApplicationTypes = applicationTypes?.sort((a, b) => a.sortOrder - b.sortOrder) || [];

  if (compact) {
    return (
      <div className="flex flex-wrap gap-2">
        {sortedApplicationTypes.map((application) => (
          <label
            key={application.id}
            className="flex items-center gap-2 cursor-pointer"
          >
            <Checkbox
              checked={selectedApplicationTypes.includes(application.id)}
              onCheckedChange={() => handleApplicationToggle(application.id)}
              className="data-[state=checked]:bg-[#FFC72C] data-[state=checked]:border-[#FFC72C]"
            />
            <span className="text-sm">{application.name}</span>
          </label>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">Filter by Application Area</h3>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
        {sortedApplicationTypes.map((application) => {
          const isSelected = selectedApplicationTypes.includes(application.id);
          const Icon = defaultIcons[application.name] || defaultIcons.default;
          
          return (
            <Card
              key={application.id}
              className={`
                relative p-3 cursor-pointer transition-all duration-200
                ${isSelected 
                  ? 'ring-2 ring-[#FFC72C] bg-[#FFC72C]/10 dark:bg-[#FFC72C]/5' 
                  : 'hover:shadow-lg hover:scale-105'
                }
              `}
              onClick={() => handleApplicationToggle(application.id)}
              data-testid={`application-filter-${application.id}`}
            >
              <div className="absolute top-2 right-2">
                <Checkbox
                  checked={isSelected}
                  className="data-[state=checked]:bg-[#FFC72C] data-[state=checked]:border-[#FFC72C] h-4 w-4"
                  onClick={(e) => e.stopPropagation()}
                />
              </div>
              
              <div className="flex flex-col items-center text-center space-y-2">
                <div 
                  className="p-2 rounded-lg"
                  style={{ backgroundColor: application.hexColor ? `${application.hexColor}20` : '#FFC72C20' }}
                >
                  {Icon}
                </div>
                
                <h4 className="text-xs font-medium line-clamp-2">{application.name}</h4>
                
                {application.category && (
                  <Badge variant="outline" className="text-xs py-0">
                    {application.category}
                  </Badge>
                )}
              </div>
            </Card>
          );
        })}
      </div>
      
      {selectedApplicationTypes.length > 0 && (
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">
            {selectedApplicationTypes.length} application{selectedApplicationTypes.length !== 1 ? 's' : ''} selected
          </span>
          <button
            onClick={() => onApplicationTypesChange([])}
            className="text-sm text-[#FFC72C] hover:text-[#FFC72C]/80 font-medium"
          >
            Clear all
          </button>
        </div>
      )}
    </div>
  );
}