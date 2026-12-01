import { ExternalLink } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

import type {
  CareerApply,
  CareerApplyStatus,
} from "@/typings/career-apply.typings";

interface CareerApplicationDetailsProps {
  application: CareerApply | null;
  onClose: () => void;
}

const statusStyles: Record<CareerApplyStatus, string> = {
  pending: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
  reviewed: "bg-blue-500/15 text-blue-600 dark:text-blue-400",
  shortlisted: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
  rejected: "bg-destructive/10 text-destructive dark:bg-destructive/20",
};

const DetailItem = ({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) => (
  <div className="rounded-lg bg-muted/50 p-3">
    <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
      {label}
    </dt>
    <dd className="mt-1 text-sm text-foreground">{children}</dd>
  </div>
);

export const CareerApplicationDetails = ({
  application,
  onClose,
}: CareerApplicationDetailsProps) => {
  return (
    <Sheet
      open={application !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <SheetContent className="flex flex-col gap-0 data-[side=right]:w-full data-[side=right]:sm:w-[55vw] data-[side=right]:sm:max-w-none">
        {application ? (
          <>
            <SheetHeader className="border-b">
              <SheetTitle>{application.fullName}</SheetTitle>
              <SheetDescription>{application.email}</SheetDescription>
            </SheetHeader>

            <div className="grid min-h-0 flex-1 grid-cols-1 gap-6 overflow-y-auto p-4 lg:grid-cols-[20rem_1fr] lg:overflow-hidden">
              {/* Left: details */}
              <div className="space-y-6 lg:overflow-y-auto lg:pr-2">
                <dl className="grid grid-cols-1 gap-3">
                  <DetailItem label="Phone">{application.phone}</DetailItem>

                  <DetailItem label="Status">
                    <span
                      className={cn(
                        "rounded-full px-3 py-1 text-xs font-medium capitalize",
                        statusStyles[application.status],
                      )}
                    >
                      {application.status}
                    </span>
                  </DetailItem>

                  <DetailItem label="Applied on">
                    {new Date(application.appliedAt).toLocaleString("en-IN")}
                  </DetailItem>

                  <DetailItem label="Job">
                    {application.jobTitle ?? "Job posting unavailable"}
                  </DetailItem>
                </dl>

                {application.bio ? (
                  <section>
                    <h3 className="text-base font-semibold">Applicant bio</h3>
                    <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                      {application.bio}
                    </p>
                  </section>
                ) : null}
              </div>

              {/* Right: resume */}
              <section className="flex min-h-[60vh] flex-col lg:min-h-0">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-semibold">Resume</h3>

                  <Button variant="outline" size="sm">
                    <a
                      href={application.resume}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalLink />
                      Open in new tab
                    </a>
                  </Button>
                </div>

                <iframe
                  key={application.id}
                  src={application.resume}
                  title={`Resume of ${application.fullName}`}
                  className="mt-3 w-full flex-1 rounded-lg border bg-muted/30"
                />
              </section>
            </div>
          </>
        ) : null}
      </SheetContent>
    </Sheet>
  );
};
