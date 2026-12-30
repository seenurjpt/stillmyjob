import Link from "next/link";
import { GUIDE_GROUPS } from "@/lib/guides";

export default function JobLinks() {
  return (
    <div className="job-links">
      {GUIDE_GROUPS.map(({ group, guides }) => (
        <div key={group}>
          <h3>{group}</h3>
          <ul>{guides.map((g) => <li key={g.slug}><Link href={`/jobs/${g.slug}`}>{g.role}</Link></li>)}</ul>
        </div>
      ))}
    </div>
  );
}
