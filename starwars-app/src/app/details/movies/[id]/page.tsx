import { DetailsBox, DetailsBoxSection } from "@/components/pages/details/details-box";
import styles from "./styles.module.scss";

interface Movie {
  title: string;
  opening_crawl: string;
  characters: {
    id: string;
    name: string;
    url: string;
  }[];
}

async function fetchDetails(id: string): Promise<Movie> {
  const res = await fetch(`http://api:8000/films/${id}/`, {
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
  const movie = await fetchDetails(id);

  const urlById = (id: string) => `http://localhost:3000/details/people/${id}/`;

  return (
    <div className={styles.container}>
      <DetailsBox title={movie.title}>
        <DetailsBoxSection title="Opening Crawl">
          <p>{movie.opening_crawl}</p>
        </DetailsBoxSection>

        <DetailsBoxSection title="Characters">
          {movie.characters.map((character, i) => (
            <span key={character.id}>
              <a href={urlById(character.id)} className={styles.link}>
                {character.name}
              </a>
              {i < movie.characters.length - 1 && ", "}
            </span>
          ))}
        </DetailsBoxSection>
      </DetailsBox>
    </div>
  );
}
