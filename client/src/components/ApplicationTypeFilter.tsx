import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { 
  Building2, 
  Snowflake, 
  Users, 
  Shield, 
  DoorOpen, 
  Route, 
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Search,
  Warehouse,
  Factory
} from 'lucide-react';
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

interface ApplicationType {
  id: string;
  name: string;
  category: string;
  description: string;
  iconUrl?: string;
  thumbnailUrl?: string;
  hexColor?: string;
  sortOrder: number;
  isPopular?: boolean;
}

interface ApplicationTypeFilterProps {
  selectedApplicationTypes: string[];
  onApplicationTypesChange: (applicationTypes: string[]) => void;
  compact?: boolean;
}

const applicationIcons: Record<string, React.ReactNode> = {
  'Cold Storage': <Snowflake className="w-5 h-5" />,
  'Pedestrian Areas': <Users className="w-5 h-5" />,
  'Column Protection': <Shield className="w-5 h-5" />,
  'Building and Equipment Protection': <Building2 className="w-5 h-5" />,
  'Building & Equipment Protection': <Building2 className="w-5 h-5" />,
  'Industrial Door Protection': <DoorOpen className="w-5 h-5" />,
  'Traffic Segregation': <Route className="w-5 h-5" />,
  'Corner Protection': <Shield className="w-5 h-5" />,
  'Wall Protection': <Warehouse className="w-5 h-5" />,
  'Rack Protection': <Factory className="w-5 h-5" />,
  'default': <Building2 className="w-5 h-5" />
};

export function ApplicationTypeFilter({ 
  selectedApplicationTypes, 
  onApplicationTypesChange,
  compact = false 
}: ApplicationTypeFilterProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [showAll, setShowAll] = useState(false);
  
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
      <div className="space-y-3">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-4 gap-3">
          {[...Array(4)].map((_, i) => (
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
        <span>Failed to load application types</span>
      </div>
    );
  }

  const sortedApplicationTypes = applicationTypes?.sort((a, b) => a.sortOrder - b.sortOrder) || [];
  
  // Filter based on search
  const filteredApplications = sortedApplicationTypes.filter(app => 
    app.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    app.category.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  // Separate popular and other applications
  const popularApplications = filteredApplications.filter(a => a.isPopular);
  const otherApplications = filteredApplications.filter(a => !a.isPopular);
  
  // Determine what to show
  const visiblePopularApplications = popularApplications.length > 0 ? popularApplications : filteredApplications.slice(0, 4);
  const visibleOtherApplications = showAll ? (popularApplications.length > 0 ? otherApplications : filteredApplications.slice(4)) : [];
  const hasMoreApplications = popularApplications.length > 0 ? otherApplications.length > 0 : filteredApplications.length > 4;

  if (compact) {
    return (
      <div className="flex flex-wrap gap-2">
        {filteredApplications.slice(0, 5).map((application) => (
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

  const ApplicationCard = ({ application }: { application: ApplicationType }) => {
    const isSelected = selectedApplicationTypes.includes(application.id);
    const Icon = applicationIcons[application.name] || applicationIcons.default;
    
    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Card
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
              </div>
            </Card>
          </TooltipTrigger>
          <TooltipContent>
            <p className="font-medium">{application.name}</p>
            {application.description && (
              <p className="text-xs text-muted-foreground mt-1">{application.description}</p>
            )}
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Filter by Application Area</h3>
        {filteredApplications.length > 0 && (
          <span className="text-sm text-muted-foreground">
            {filteredApplications.length} areas available
          </span>
        )}
      </div>
      
      {/* Search bar for many application types */}
      {sortedApplicationTypes.length > 8 && (
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            placeholder="Search application areas..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 h-9"
          />
        </div>
      )}
      
      {/* Popular/Main applications section */}
      {visiblePopularApplications.length > 0 && (
        <div className="space-y-2">
          {popularApplications.length > 0 && (
            <h4 className="text-sm font-medium text-muted-foreground">Most Popular</h4>
          )}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {visiblePopularApplications.map((application) => (
              <ApplicationCard key={application.id} application={application} />
            ))}
          </div>
        </div>
      )}
      
      {/* Expandable section for other applications */}
      {showAll && visibleOtherApplications.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-sm font-medium text-muted-foreground">All Other Areas</h4>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {visibleOtherApplications.map((application) => (
              <ApplicationCard key={application.id} application={application} />
            ))}
          </div>
        </div>
      )}
      
      {/* Show more/less button */}
      {hasMoreApplications && !searchTerm && (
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
              Show all {popularApplications.length > 0 ? otherApplications.length : filteredApplications.length - 4} other areas
            </>
          )}
        </Button>
      )}
      
      {selectedApplicationTypes.length > 0 && (
        <div className="flex items-center justify-between pt-2 border-t">
          <span className="text-sm text-muted-foreground">
            {selectedApplicationTypes.length} area{selectedApplicationTypes.length !== 1 ? 's' : ''} selected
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