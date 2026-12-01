import ActivitiesPage from "@/components/corporate/ActivitiesPage";
import { corporateMetadata } from "@/components/corporate/metadata";
import { getActivities } from "@/lib/content/activities";

export const metadata = corporateMetadata("en", "/activities", getActivities("en").meta);

export default function Page() {
  return <ActivitiesPage locale="en" />;
}
