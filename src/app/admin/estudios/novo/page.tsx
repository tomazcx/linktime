import { PageHeader } from "@/components/admin/page-header";
import { createStudio } from "../actions";
import { StudioForm } from "../studio-form";
import { adminHref } from "@/lib/admin-path";

export default function NewStudioPage() {
  return (
    <>
      <PageHeader title="Novo estúdio" back={{ href: adminHref("/estudios"), label: "Estúdios" }} />
      <StudioForm action={createStudio} />
    </>
  );
}
