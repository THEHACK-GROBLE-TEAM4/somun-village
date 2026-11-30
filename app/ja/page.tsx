// 첫 화면 (일본어)
import { LandingRoute, landingMetadata } from "../_components/LandingRoute";

export const metadata = landingMetadata("ja");

export default function HomePage() {
  return <LandingRoute locale="ja" />;
}
