import { useMemo, useState } from "react";
import {
  type ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { ChevronLeft, ChevronRight, Eye, Trash2 } from "lucide-react";

import {
  useDeleteCareerApply,
  useUpdateCareerApply,
} from "@/hooks/services/useCareerApply";

import type {
  CareerApply,
  CareerApplyQuery,
  CareerApplyStatus,
} from "@/typings/career-apply.typings";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { DeleteConfirmDialog } from "@/components/common/DeleteConfirmDialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface CareerApplicationTableProps {
  applications: CareerApply[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  filters: CareerApplyQuery;
  isLoading: boolean;
  isFetching: boolean;
  isPlaceholderData: boolean;
  isError: boolean;
  onPageChange: (page: number) => void;
  onViewApplication: (application: CareerApply) => void;
}

const statusOptions: CareerApplyStatus[] = [
  "pending",
  "reviewed",
  "shortlisted",
  "rejected",
];

const allowedTransitions: Record<CareerApplyStatus, CareerApplyStatus[]> = {
  pending: ["reviewed", "rejected"],
  reviewed: ["shortlisted", "rejected"],
  shortlisted: ["rejected"],
  rejected: [],
};

const statusStyles: Record<CareerApplyStatus, string> = {
  pending: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
  reviewed: "bg-blue-500/15 text-blue-600 dark:text-blue-400",
  shortlisted: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
  rejected: "bg-destructive/10 text-destructive dark:bg-destructive/20",
};

const formatDate = (value: string) =>
  new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export const CareerApplicationTable = ({
  applications,
  pagination,
  isLoading,
  isFetching,
  isPlaceholderData,
  isError,
  onPageChange,
  onViewApplication,
}: CareerApplicationTableProps) => {
  const updateApplication = useUpdateCareerApply();
  const deleteApplication = useDeleteCareerApply();

  const [applicationToDelete, setApplicationToDelete] =
    useState<CareerApply | null>(null);

  const columns = useMemo<ColumnDef<CareerApply>[]>(() => {
    const handleStatusChange = (
      application: CareerApply,
      status: CareerApplyStatus,
    ) => {
      if (application.status === status) return;

      updateApplication.mutate({
        id: application.id,
        input: { status },
      });
    };

    return [
      {
        accessorKey: "fullName",
        header: "Applicant",
        cell: ({ row }) => {
          const application = row.original;

          return (
            <div>
              <button
                type="button"
                onClick={() => onViewApplication(application)}
                className="text-left text-sm font-medium text-primary hover:underline"
              >
                {application.fullName}
              </button>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {application.email}
              </p>
            </div>
          );
        },
      },
      {
        accessorKey: "phone",
        header: "Contact",
        cell: ({ row }) => (
          <span className="text-muted-foreground">{row.original.phone}</span>
        ),
      },
      {
        accessorKey: "jobTitle",
        header: "Job",
        cell: ({ row }) => (
          <span className="text-sm font-medium">
            {row.original.jobTitle ?? "Job posting unavailable"}
          </span>
        ),
      },
      {
        accessorKey: "appliedAt",
        header: "Applied on",
        cell: ({ row }) => (
          <span className="whitespace-nowrap text-sm text-muted-foreground">
            {formatDate(row.original.appliedAt)}
          </span>
        ),
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => {
          const application = row.original;
          const hasTransitions =
            allowedTransitions[application.status].length > 0;

          return (
            <Select
              value={application.status}
              disabled={updateApplication.isPending || !hasTransitions}
              onValueChange={(value) =>
                handleStatusChange(application, value as CareerApplyStatus)
              }
            >
              <SelectTrigger
                className={cn(
                  "h-7 w-[130px] rounded-full px-3 text-xs font-medium capitalize",
                  statusStyles[application.status],
                )}
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {statusOptions.map((status) => (
                  <SelectItem
                    key={status}
                    value={status}
                    className="capitalize"
                    disabled={
                      status !== application.status &&
                      !allowedTransitions[application.status].includes(status)
                    }
                  >
                    {status}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          );
        },
      },
      {
        id: "actions",
        header: () => <div className="text-right">Actions</div>,
        cell: ({ row }) => {
          const application = row.original;

          return (
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label={`View application from ${application.fullName}`}
                title="View application"
                onClick={() => onViewApplication(application)}
              >
                <Eye className="size-4" />
              </Button>

              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label={`Delete application from ${application.fullName}`}
                title="Delete application"
                disabled={deleteApplication.isPending}
                onClick={() => setApplicationToDelete(application)}
              >
                <Trash2 className="size-4 text-destructive" />
              </Button>
            </div>
          );
        },
      },
    ];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [updateApplication.isPending, deleteApplication.isPending]);

  const table = useReactTable({
    data: applications,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getRowId: (row) => row.id,
    manualPagination: true,
    pageCount: pagination?.totalPages ?? -1,
  });

  const confirmDelete = () => {
    if (!applicationToDelete) return;

    deleteApplication.mutate(applicationToDelete.id, {
      onSettled: () => setApplicationToDelete(null),
    });
  };

  const renderBody = () => {
    if (isLoading) {
      return Array.from({ length: 5 }).map((_, index) => (
        <TableRow key={`skeleton-${index}`}>
          {columns.map((_, cellIndex) => (
            <TableCell key={cellIndex}>
              <Skeleton className="h-5 w-full" />
            </TableCell>
          ))}
        </TableRow>
      ));
    }

    if (isError) {
      return (
        <TableRow>
          <TableCell
            colSpan={columns.length}
            className="h-24 text-center text-sm text-destructive"
          >
            Failed to load career applications.
          </TableCell>
        </TableRow>
      );
    }

    if (table.getRowModel().rows.length === 0) {
      return (
        <TableRow>
          <TableCell colSpan={columns.length} className="h-32 text-center">
            <h3 className="text-base font-semibold">No applications found</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Try changing the filters or check back later.
            </p>
          </TableCell>
        </TableRow>
      );
    }

    return table.getRowModel().rows.map((row) => (
      <TableRow key={row.id}>
        {row.getVisibleCells().map((cell) => (
          <TableCell key={cell.id}>
            {flexRender(cell.column.columnDef.cell, cell.getContext())}
          </TableCell>
        ))}
      </TableRow>
    ));
  };

  return (
    <div
      className={cn(
        "overflow-hidden rounded-lg border bg-background transition",
        isPlaceholderData ? "opacity-60" : "opacity-100",
      )}
    >
      <div className="flex items-center justify-between border-b px-4 py-3">
        <h2 className="text-lg font-semibold">Applications</h2>

        {isFetching ? (
          <span className="text-xs text-muted-foreground">Updating...</span>
        ) : null}
      </div>

      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead key={header.id}>
                  {header.isPlaceholder
                    ? null
                    : flexRender(
                        header.column.columnDef.header,
                        header.getContext(),
                      )}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>

        <TableBody>{renderBody()}</TableBody>
      </Table>

      {pagination && pagination.totalPages > 1 ? (
        <div className="flex flex-col gap-3 border-t px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <span className="text-sm text-muted-foreground">
            Page {pagination.page} of {pagination.totalPages}
          </span>

          <div className="flex gap-2 sm:justify-end">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={pagination.page <= 1}
              onClick={() => onPageChange(pagination.page - 1)}
            >
              <ChevronLeft className="size-4" />
              Previous
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => onPageChange(pagination.page + 1)}
            >
              Next
              <ChevronRight className="size-4" />
            </Button>
          </div>
        </div>
      ) : null}

      <DeleteConfirmDialog
        open={applicationToDelete !== null}
        onOpenChange={(open) => {
          if (!open) setApplicationToDelete(null);
        }}
        title="Delete application?"
        itemName={applicationToDelete?.fullName}
        isDeleting={deleteApplication.isPending}
        onConfirm={confirmDelete}
      />
    </div>
  );
};
