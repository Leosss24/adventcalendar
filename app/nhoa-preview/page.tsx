import { notFound } from "next/navigation";
import { NhoaDesignPreview } from "./preview";

// Isolated design surface: no account/session impersonation and no DB writes.
// Never available in a production build.
export default function Page() {
  if (process.env.NODE_ENV !== "development") notFound();
  return <NhoaDesignPreview />;
}
