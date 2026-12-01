import ActivitiesPage from "@/components/corporate/ActivitiesPage";
import { corporateMetadata } from "@/components/corporate/metadata";
import { getActivity } from "@/lib/content/activities";

export const metadata = corporateMetadata("ar", "/activities/agricultural-drones", getActivity("ar", "agricultural-drones").meta);

export default function Page() {
  return <ActivitiesPage locale="ar" slug="agricultural-drones" />;
}
