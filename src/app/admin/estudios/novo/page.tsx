import { PageHeader } from "@/components/admin/page-header";
import { createStudio } from "../actions";
import { StudioForm } from "../studio-form";

export default function NewStudioPage() {
  return (
    <>
      <PageHeader title="Novo estúdio" back={{ href: "/admin/estudios", label: "Estúdios" }} />
      <StudioForm action={createStudio} />
    </>
  );
}
