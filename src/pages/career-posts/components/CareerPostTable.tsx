import { useMemo, useState } from "react";
import {
  type ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  Pencil,
  Trash2,
} from "lucide-react";

import {
  useDeleteCareerPost,
  useUpdateCareerPost,
} from "@/hooks/services/useCareerpost";

import type {
  CareerPost,
  CareerPostStatus,
  JobType,
  Pagination,
} from "@/typings/careerpost.typings";
import type { CareerCategory } from "@/typings/career-category.typings";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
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

interface CareerPostTableProps {
  posts: CareerPost[];
  categories: CareerCategory[];
  pagination?: Pagination;
  isLoading: boolean;
  isError: boolean;
  onPageChange: (page: number) => void;
  onEdit: (post: CareerPost) => void;
}

const statusOptions: CareerPostStatus[] = ["draft", "published", "closed"];

const jobTypeOptions: JobType[] = ["FullTime", "PartTime", "Contract"];

const statusStyles: Record<CareerPostStatus, string> = {
  draft: "bg-muted text-muted-foreground",
  published: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
  closed: "bg-destructive/10 text-destructive dark:bg-destructive/20",
};

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return date.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export const CareerPostTable = ({
  posts,
  categories,
  pagination,
  isLoading,
  isError,
  onPageChange,
  onEdit,
}: CareerPostTableProps) => {
  const updateCareerPost = useUpdateCareerPost();
  const deleteCareerPost = useDeleteCareerPost();

  const [postToDelete, setPostToDelete] = useState<CareerPost | null>(null);

  const columns = useMemo<ColumnDef<CareerPost>[]>(() => {
    const getCategoryName = (categoryId: string) =>
      categories.find((category) => category.id === categoryId)?.jobcategory ??
      "—";

    const handleStatusChange = (post: CareerPost, status: CareerPostStatus) => {
      if (post.status === status) return;

      updateCareerPost.mutate({
        id: post.id,
        input: { status },
      });
    };

    const handleJobTypeChange = (post: CareerPost, jobType: JobType) => {
      if (post.jobType === jobType) return;

      updateCareerPost.mutate({
        id: post.id,
        input: { jobType },
      });
    };

    return [
      {
        accessorKey: "jobTitle",
        header: "Job title",
        cell: ({ row }) => (
          <span className="font-medium">{row.original.jobTitle}</span>
        ),
      },
      {
        id: "category",
        header: "Category",
        cell: ({ row }) => (
          <span className="text-muted-foreground">
            {getCategoryName(row.original.jobCategory)}
          </span>
        ),
      },
      {
        accessorKey: "jobType",
        header: "Job type",
        cell: ({ row }) => {
          const post = row.original;

          return (
            <Select
              value={post.jobType}
              disabled={updateCareerPost.isPending}
              onValueChange={(value) =>
                handleJobTypeChange(post, value as JobType)
              }
            >
              <SelectTrigger className="h-8 w-[130px] text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {jobTypeOptions.map((jobType) => (
                  <SelectItem key={jobType} value={jobType}>
                    {jobType}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          );
        },
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => {
          const post = row.original;

          return (
            <Select
              value={post.status}
              disabled={updateCareerPost.isPending}
              onValueChange={(value) =>
                handleStatusChange(post, value as CareerPostStatus)
              }
            >
              <SelectTrigger
                className={cn(
                  "h-7 w-[120px] rounded-full px-3 text-xs font-medium capitalize",
                  statusStyles[post.status],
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
        accessorKey: "postedAt",
        header: "Posted at",
        cell: ({ row }) => (
          <span className="whitespace-nowrap text-sm text-muted-foreground">
            {formatDate(row.original.postedAt)}
          </span>
        ),
      },
      {
        id: "actions",
        header: () => <div className="text-right">Actions</div>,
        cell: ({ row }) => {
          const post = row.original;

          return (
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label={`Edit ${post.jobTitle}`}
                title="Edit career post"
                onClick={() => onEdit(post)}
              >
                <Pencil className="size-4" />
              </Button>

              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label={`Delete ${post.jobTitle}`}
                title="Delete career post"
                disabled={deleteCareerPost.isPending}
                onClick={() => setPostToDelete(post)}
              >
                <Trash2 className="size-4 text-destructive" />
              </Button>
            </div>
          );
        },
      },
    ];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categories, updateCareerPost.isPending, deleteCareerPost.isPending]);

  const table = useReactTable({
    data: posts,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getRowId: (row) => row.id,
    manualPagination: true,
    pageCount: pagination?.totalPages ?? -1,
  });

  const confirmDelete = () => {
    if (!postToDelete) return;

    deleteCareerPost.mutate(postToDelete.id, {
      onSettled: () => setPostToDelete(null),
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
            Failed to load career posts.
          </TableCell>
        </TableRow>
      );
    }

    if (table.getRowModel().rows.length === 0) {
      return (
        <TableRow>
          <TableCell
            colSpan={columns.length}
            className="h-24 text-center text-sm text-muted-foreground"
          >
            No career posts found.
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
    <div className="overflow-hidden rounded-lg border bg-background">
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

      <AlertDialog
        open={postToDelete !== null}
        onOpenChange={(open) => {
          if (!open && !deleteCareerPost.isPending) setPostToDelete(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete career post?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete "{postToDelete?.jobTitle}". This
              action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteCareerPost.isPending}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={deleteCareerPost.isPending}
              onClick={(event) => {
                event.preventDefault();
                confirmDelete();
              }}
              variant="destructive"
            >
              {deleteCareerPost.isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : null}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
