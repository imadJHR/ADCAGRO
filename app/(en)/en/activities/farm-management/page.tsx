import ActivitiesPage from "@/components/corporate/ActivitiesPage";
import { corporateMetadata } from "@/components/corporate/metadata";
import { getActivity } from "@/lib/content/activities";

export const metadata = corporateMetadata("en", "/activities/farm-management", getActivity("en", "farm-management").meta);

export default function Page() {
  return <ActivitiesPage locale="en" slug="farm-management" />;
}
