import { PageHeader } from "@/components/admin/page-header";
import { createLink } from "../actions";
import { LinkForm } from "../link-form";
import { adminHref } from "@/lib/admin-path";

export default function NewLinkPage() {
  return (
    <>
      <PageHeader title="Novo link" back={{ href: adminHref("/links"), label: "Links" }} />
      <LinkForm action={createLink} />
    </>
  );
}
