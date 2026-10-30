import { PageHeader } from "@/components/admin/page-header";
import { createLink } from "../actions";
import { LinkForm } from "../link-form";

export default function NewLinkPage() {
  return (
    <>
      <PageHeader title="Novo link" back={{ href: "/admin/links", label: "Links" }} />
      <LinkForm action={createLink} />
    </>
  );
}
