import { permanentRedirect } from "next/navigation";

export default function WorkshopsPage() {
  permanentRedirect("/events?category=workshop");
}
