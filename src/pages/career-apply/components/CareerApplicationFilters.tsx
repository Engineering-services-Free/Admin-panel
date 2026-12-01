import { RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import type {
  CareerApplyQuery,
  CareerApplyStatus,
} from "@/typings/career-apply.typings";

interface CareerApplicationFiltersProps {
  filters: CareerApplyQuery;
  onFilterChange: (filters: CareerApplyQuery) => void;
  onResetFilters: () => void;
}

const statusOptions: CareerApplyStatus[] = [
  "pending",
  "reviewed",
  "shortlisted",
  "rejected",
];

// Radix Select doesn't allow an empty string as an item value
const ALL_STATUSES = "all";

export const CareerApplicationFilters = ({
  filters,
  onFilterChange,
  onResetFilters,
}: CareerApplicationFiltersProps) => {
  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;

    onFilterChange({
      ...filters,
      [name]: value || undefined,
    });
  };

  const handleStatusChange = (value: string | null) => {
    onFilterChange({
      ...filters,
      status:
        value === ALL_STATUSES
          ? undefined
          : statusOptions.find((status) => status === value),
    });
  };

  return (
    <Card>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-2">
            <Label htmlFor="search">Search</Label>
            <Input
              id="search"
              name="search"
              value={filters.search ?? ""}
              onChange={handleInputChange}
              placeholder="Search applicants"
            />
          </div>

          <div className="space-y-2">
            <Label>Status</Label>
            <Select
              value={filters.status ?? ALL_STATUSES}
              onValueChange={handleStatusChange}
            >
              <SelectTrigger className="w-full capitalize">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL_STATUSES}>All statuses</SelectItem>
                {statusOptions.map((status) => (
                  <SelectItem
                    key={status}
                    value={status}
                    className="capitalize"
                  >
                    {status}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              name="email"
              value={filters.email ?? ""}
              onChange={handleInputChange}
              placeholder="Search by email"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="jobId">Job ID</Label>
            <Input
              id="jobId"
              name="jobId"
              value={filters.jobId ?? ""}
              onChange={handleInputChange}
              placeholder="Enter job ID"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <Button type="button" variant="outline" onClick={onResetFilters}>
            <RotateCcw />
            Reset filters
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
