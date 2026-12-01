import ActivitiesPage from "@/components/corporate/ActivitiesPage";
import { corporateMetadata } from "@/components/corporate/metadata";
import { getActivity } from "@/lib/content/activities";

export const metadata = corporateMetadata("en", "/activities/agricultural-drones", getActivity("en", "agricultural-drones").meta);

export default function Page() {
  return <ActivitiesPage locale="en" slug="agricultural-drones" />;
}
