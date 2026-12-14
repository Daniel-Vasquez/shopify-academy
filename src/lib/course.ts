import { getCollection, type CollectionEntry } from "astro:content";

export interface Lesson {
  entry: CollectionEntry<"sections">;
  href: string;
  sectionId: string;
  title: string;
  minutes: number;
}

export interface Module {
  id: string;
  number: number;
  slug: string;
  title: string;
  description?: string;
  plannedSections: number;
  lessons: Lesson[];
}

// Módulos publicados con sus lecciones en orden; los que aún no tienen lecciones se omiten
export async function getCourseTree(): Promise<Module[]> {
  const courses = await getCollection("courses", ({ data }) => data.published);
  const sections = await getCollection("sections");

  return courses
    .map(({ data: course }, index) => ({
      id: course.id,
      number: index + 1,
      slug: course.slug,
      title: course.title,
      description: course.description,
      plannedSections: course.plannedSections,
      lessons: sections
        .filter((entry) => entry.data.course === course.id)
        .sort((a, b) => a.data.order - b.data.order)
        .map((entry) => ({
          entry,
          href: `/cursos/${course.slug}/${entry.id.split("/").pop()}`,
          sectionId: entry.data.sectionId,
          title: entry.data.title,
          minutes: entry.data.minutes,
        })),
    }))
    .filter((module) => module.lessons.length > 0);
}
