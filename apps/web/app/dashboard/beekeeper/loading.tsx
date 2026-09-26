import BeeLoader from "@/components/ui/BeeLoader";

export default function BeekeeperLoading() {
  return <BeeLoader fullScreen={false} message="Loading Apiary & Telemetry..." />;
}
