import ActivitiesPage from "@/components/corporate/ActivitiesPage";
import { corporateMetadata } from "@/components/corporate/metadata";
import { getActivity } from "@/lib/content/activities";

export const metadata = corporateMetadata("ar", "/activities/agritech", getActivity("ar", "agritech").meta);

export default function Page() {
  return <ActivitiesPage locale="ar" slug="agritech" />;
}
