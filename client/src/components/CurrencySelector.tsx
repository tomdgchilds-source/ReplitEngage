import { Globe } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { CURRENCY_OPTIONS } from '@shared/currency';
import { useCurrency } from '@/contexts/CurrencyContext';

export function CurrencySelector() {
  const { selectedCurrency, setCurrency, isLoading } = useCurrency();

  return (
    <Select 
      value={selectedCurrency} 
      onValueChange={setCurrency}
      disabled={isLoading}
    >
      <SelectTrigger className="w-36 h-10 text-sm border-2 border-gray-300 hover:border-yellow-400" data-testid="select-currency">
        <div className="flex items-center gap-2">
          <Globe className="h-4 w-4 text-yellow-600" />
          <SelectValue />
        </div>
      </SelectTrigger>
      <SelectContent align="end" side="bottom" className="min-w-36">
        {CURRENCY_OPTIONS.map((currency) => (
          <SelectItem 
            key={currency.code} 
            value={currency.code}
            data-testid={`option-currency-${currency.code}`}
          >
            <div className="flex items-center justify-between w-full">
              <span className="font-medium">{currency.code}</span>
              <span className="text-sm text-gray-500 ml-2">{currency.symbol}</span>
            </div>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}