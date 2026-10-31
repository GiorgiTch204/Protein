import { Circle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { getStockStatus } from "@/lib/utils";

/**
 * Dynamic inventory badge:
 *  - "in"  -> green "In Stock" + live quantity counter
 *  - "low" -> amber "Only N left" urgency state
 *  - "out" -> red "Out of Stock", disabled styling implied by caller
 */
export function StockBadge({ stockCount, lowStockAt = 10, className }) {
  const status = getStockStatus(stockCount, lowStockAt);

  if (status === "out") {
    return (
      <Badge variant="destructive" className={className}>
        <Circle className="h-2 w-2 fill-current" />
        Out of Stock
      </Badge>
    );
  }

  if (status === "low") {
    return (
      <Badge variant="warning" className={className}>
        <Circle className="h-2 w-2 fill-current" />
        Only {stockCount} left
      </Badge>
    );
  }

  return (
    <Badge variant="success" className={className}>
      <Circle className="h-2 w-2 fill-current" />
      In Stock · {stockCount}
    </Badge>
  );
}
