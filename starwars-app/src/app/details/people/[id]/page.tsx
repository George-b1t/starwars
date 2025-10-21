import { DetailsBox, DetailsBoxSection } from "@/components/pages/details/details-box";
import styles from "./styles.module.scss";

interface Person {
  name: string;
  birth_year: string;
  gender: string;
  eye_color: string;
  hair_color: string;
  height: string;
  mass: string;
  films: {
    id: string;
    title: string;
    url: string;
  }[];
}

async function fetchDetails(id: string): Promise<Person> {
  const res = await fetch(`http://api:8000/people/${id}/`, {
    cache: 'no-cache',
  });

  if (!res.ok) throw new Error("Failed to fetch");
  return res.json();
}

interface DetailsPageProps {
  params: Promise<{ id: string }>;
}

export default async function DetailsPage({ params }: DetailsPageProps) {
  const { id } = await params;
  const person = await fetchDetails(id);

  const urlById = (id: string) => `http://localhost:3000/details/movies/${id}/`;

  return (
    <div className={styles.container}>
      <DetailsBox title={person.name}>
        <DetailsBoxSection title="Details">
          <p>Birth Year: {person.birth_year}</p>
          <p>Gender: {person.gender}</p>
          <p>Eye Color: {person.eye_color}</p>
          <p>Hair Color: {person.hair_color}</p>
          <p>Height: {person.height}</p>
          <p>Mass: {person.mass}</p>
        </DetailsBoxSection>

        <DetailsBoxSection title="Movies">
          {person.films.map((film, i) => (
            <span key={film.id}>
              <a href={urlById(film.id)} className={styles.link}>
                {film.title}
              </a>
              {i < person.films.length - 1 && ", "}
            </span>
          ))}
        </DetailsBoxSection>
      </DetailsBox>
    </div>
  );
}
