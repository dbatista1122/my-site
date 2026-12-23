import { Story } from "@/app/(home)/story";
import { chapters } from "@/lib/story";

export default function HomePage() {
  return <Story chapters={chapters} />;
}
