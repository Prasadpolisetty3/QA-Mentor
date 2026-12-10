import type { Metadata } from "next";
import { CourseOverview } from "@/components/course/course-overview";

export const metadata: Metadata = { title: "Course" };

export default function Page() {
  return <CourseOverview />;
}
