// 첫 화면 (영어)
import { LandingRoute, landingMetadata } from "../_components/LandingRoute";

export const metadata = landingMetadata("en");

export default function HomePage() {
  return <LandingRoute locale="en" />;
}
