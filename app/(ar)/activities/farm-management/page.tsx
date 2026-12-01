import ActivitiesPage from "@/components/corporate/ActivitiesPage";
import { corporateMetadata } from "@/components/corporate/metadata";
import { getActivity } from "@/lib/content/activities";

export const metadata = corporateMetadata("ar", "/activities/farm-management", getActivity("ar", "farm-management").meta);

export default function Page() {
  return <ActivitiesPage locale="ar" slug="farm-management" />;
}
