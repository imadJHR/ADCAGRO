import ActivitiesPage from "@/components/corporate/ActivitiesPage";
import { corporateMetadata } from "@/components/corporate/metadata";
import { getActivity } from "@/lib/content/activities";

export const metadata = corporateMetadata("en", "/activities/agritech", getActivity("en", "agritech").meta);

export default function Page() {
  return <ActivitiesPage locale="en" slug="agritech" />;
}
