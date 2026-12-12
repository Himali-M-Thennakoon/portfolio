import type { Profile } from "@/types/portfolio";

const sections = [
  ["athletics", "Volleyball"],
  ["education", "Education"],
  ["leadership", "Leadership"],
  ["certifications", "Courses and certifications"],
  ["languages", "Languages"],
  ["objectives", "Professional objectives"],
] as const;

export default function ProfileFacts({ profile }: { profile: Profile }) {
  return sections.map(([key, label]) => (
    profile[key].length > 0 && (
      <section className="profile-facts" key={key}>
        <h3>{label}</h3>
        <ul>{profile[key].map((item, index) => <li key={index}>{item}</li>)}</ul>
      </section>
    )
  ));
}
