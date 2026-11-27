import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RichTextEditor } from "@/components/rich-text-editor";
import { htmlToText } from "@/lib/htmlToText";

import type {
  CareerPost,
  CareerPostStatus,
  JobType,
} from "@/typings/careerpost.typings";

import type { CareerCategory } from "@/typings/career-category.typings";

import { parseSalary } from "../utils/salary.utils";

export interface CareerPostFormValues {
  jobTitle: string;
  jobCategory: string;
  shortDescription: string;
  jobType: JobType;
  status: CareerPostStatus;
  detailDescription: string;
  location: string;
  experience: string;
  salaryFrom: string;
  salaryTo: string;
  applicationDeadline: string;
  requirements: string[];
  responsibilities: string[];
  postedAt: string;
}

interface CareerPostFormProps {
  categories: CareerCategory[];
  initialValues?: CareerPost | null;
  isSubmitting: boolean;
  submitLabel: string;
  onSubmit: (values: CareerPostFormValues) => void;
  onCancel: () => void;
}

const emptyValues: CareerPostFormValues = {
  jobTitle: "",
  jobCategory: "",
  shortDescription: "",
  jobType: "FullTime",
  status: "draft",
  detailDescription: "",
  location: "",
  experience: "",
  salaryFrom: "",
  salaryTo: "",
  applicationDeadline: "",
  requirements: [""],
  responsibilities: [""],
  postedAt: "",
};

const DETAIL_DESCRIPTION_MAX_LENGTH = 20000;

export const toFormValues = (
  careerPost?: CareerPost | null,
): CareerPostFormValues => {
  if (!careerPost) {
    return emptyValues;
  }

  const { from, to } = parseSalary(careerPost.salary);

  return {
    jobTitle: careerPost.jobTitle,
    jobCategory: careerPost.jobCategory,
    shortDescription: careerPost.shortDescription,
    jobType: careerPost.jobType,
    status: careerPost.status,
    detailDescription: careerPost.detailDescription,
    location: careerPost.location ?? "",
    experience: careerPost.experience ?? "",
    salaryFrom: from,
    salaryTo: to,
    applicationDeadline: careerPost.applicationDeadline
      ? new Date(careerPost.applicationDeadline).toISOString().slice(0, 16)
      : "",
    requirements: careerPost.requirements?.length
      ? careerPost.requirements
      : [""],
    responsibilities: careerPost.responsibilities?.length
      ? careerPost.responsibilities
      : [""],
    postedAt: careerPost.postedAt
      ? new Date(careerPost.postedAt).toISOString().slice(0, 16)
      : "",
  };
};

type ListField = "requirements" | "responsibilities";

export const CareerPostForm = ({
  categories,
  initialValues,
  isSubmitting,
  submitLabel,
  onSubmit,
  onCancel,
}: CareerPostFormProps) => {
  const [values, setValues] = useState<CareerPostFormValues>(() =>
    toFormValues(initialValues),
  );
  const [detailDescriptionError, setDetailDescriptionError] = useState("");

  const handleChange = (
    event: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = event.target;

    setValues((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleDetailDescriptionChange = (detailDescription: string) => {
    setValues((previous) => ({
      ...previous,
      detailDescription,
    }));
    setDetailDescriptionError("");
  };

  const handleListItemChange = (
    field: ListField,
    index: number,
    value: string,
  ) => {
    setValues((previous) => {
      const items = [...previous[field]];
      items[index] = value;

      return {
        ...previous,
        [field]: items,
      };
    });
  };

  const addListItem = (field: ListField) => {
    setValues((previous) => ({
      ...previous,
      [field]: [...previous[field], ""],
    }));
  };

  const removeListItem = (field: ListField, index: number) => {
    setValues((previous) => {
      const items = previous[field].filter(
        (_, itemIndex) => itemIndex !== index,
      );

      return {
        ...previous,
        [field]: items.length ? items : [""],
      };
    });
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!htmlToText(values.detailDescription)) {
      setDetailDescriptionError("Detailed description is required.");
      return;
    }

    if (values.detailDescription.length > DETAIL_DESCRIPTION_MAX_LENGTH) {
      setDetailDescriptionError(
        "Detailed description cannot exceed 20,000 characters.",
      );
      return;
    }

    setDetailDescriptionError("");

    onSubmit({
      ...values,
      requirements: values.requirements
        .map((item) => item.trim())
        .filter(Boolean),
      responsibilities: values.responsibilities
        .map((item) => item.trim())
        .filter(Boolean),
    });
  };

  return (
    <form
      id="career-form"
      onSubmit={handleSubmit}
      className=" space-y-5"
    >
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="jobTitle">Job title *</Label>

          <Input
            id="jobTitle"
            name="jobTitle"
            value={values.jobTitle}
            onChange={handleChange}
            placeholder="Senior Backend Engineer"
            required
            maxLength={200}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="jobCategory">Job category *</Label>

          <select
            id="jobCategory"
            name="jobCategory"
            value={values.jobCategory}
            onChange={handleChange}
            required
            className="h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          >
            <option value="">Select category</option>

            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.jobcategory}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="jobType">Job type *</Label>

          <select
            id="jobType"
            name="jobType"
            value={values.jobType}
            onChange={handleChange}
            required
            className="h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          >
            <option value="FullTime">Full time</option>
            <option value="PartTime">Part time</option>
            <option value="Contract">Contract</option>
          </select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="status">Status</Label>

          <select
            id="status"
            name="status"
            value={values.status}
            onChange={handleChange}
            className="h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          >
            <option value="draft">Draft</option>
            <option value="published">Published</option>
            <option value="closed">Closed</option>
          </select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="location">Location</Label>

          <Input
            id="location"
            name="location"
            value={values.location}
            onChange={handleChange}
            placeholder="Remote / Bengaluru"
            maxLength={200}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="experience">Experience</Label>

          <Input
            id="experience"
            name="experience"
            value={values.experience}
            onChange={handleChange}
            placeholder="3+ years"
            maxLength={100}
          />
        </div>

        <div className="space-y-2 md:col-span-2">
          <Label>Salary range</Label>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="salaryFrom">From (₹)</Label>

              <Input
                id="salaryFrom"
                name="salaryFrom"
                type="number"
                min={0}
                value={values.salaryFrom}
                onChange={handleChange}
                placeholder="1500000"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="salaryTo">To (₹)</Label>

              <Input
                id="salaryTo"
                name="salaryTo"
                type="number"
                min={0}
                value={values.salaryTo}
                onChange={handleChange}
                placeholder="2500000"
              />
            </div>
          </div>

          {values.salaryFrom || values.salaryTo ? (
            <p className="text-sm text-gray-600">
              Salary preview:{" "}
              <span className="font-medium text-gray-900">
                {formatSalaryPreview(values.salaryFrom, values.salaryTo)}
              </span>
            </p>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="applicationDeadline">Application deadline</Label>

          <Input
            id="applicationDeadline"
            name="applicationDeadline"
            type="datetime-local"
            value={values.applicationDeadline}
            onChange={handleChange}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="postedAt">Posted at</Label>

          <Input
            id="postedAt"
            name="postedAt"
            type="datetime-local"
            value={values.postedAt}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="shortDescription">Short description *</Label>

        <Textarea
          id="shortDescription"
          name="shortDescription"
          value={values.shortDescription}
          onChange={handleChange}
          placeholder="Briefly describe this role"
          rows={3}
          required
          maxLength={500}
        />
      </div>

      <div className="space-y-2">
        <RichTextEditor
          id="detailDescription"
          label="Detailed description"
          value={values.detailDescription}
          onImmediateChange={handleDetailDescriptionChange}
          placeholder="Write the complete job description"
          required
          error={detailDescriptionError}
          characterLimit={DETAIL_DESCRIPTION_MAX_LENGTH}
          minHeight={200}
        />
      </div>

      <div className="space-y-3">
        <Label>Requirements</Label>

        {values.requirements.map((requirement, index) => (
          <div key={`requirement-${index}`} className="flex items-center gap-2">
            <Input
              value={requirement}
              onChange={(event) =>
                handleListItemChange("requirements", index, event.target.value)
              }
              placeholder="Enter requirement"
              maxLength={500}
            />

            {values.requirements.length > 1 ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => removeListItem("requirements", index)}
              >
                Remove
              </Button>
            ) : null}
          </div>
        ))}

        <Button
          type="button"
          variant="outline"
          onClick={() => addListItem("requirements")}
        >
          Add requirement
        </Button>
      </div>

      <div className="space-y-3">
        <Label>Responsibilities</Label>

        {values.responsibilities.map((responsibility, index) => (
          <div
            key={`responsibility-${index}`}
            className="flex items-center gap-2"
          >
            <Input
              value={responsibility}
              onChange={(event) =>
                handleListItemChange(
                  "responsibilities",
                  index,
                  event.target.value,
                )
              }
              placeholder="Enter responsibility"
              maxLength={500}
            />

            {values.responsibilities.length > 1 ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => removeListItem("responsibilities", index)}
              >
                Remove
              </Button>
            ) : null}
          </div>
        ))}

        <Button
          type="button"
          variant="outline"
          onClick={() => addListItem("responsibilities")}
        >
          Add responsibility
        </Button>
      </div>

      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>

        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving..." : submitLabel}
        </Button>
      </div>
    </form>
  );
};

const formatSalaryPreview = (from: string, to: string): string => {
  if (!from && !to) {
    return "";
  }

  if (from && to) {
    return `₹${Number(from).toLocaleString("en-IN")} - ₹${Number(
      to,
    ).toLocaleString("en-IN")}`;
  }

  return `₹${Number(from || to).toLocaleString("en-IN")}`;
};
