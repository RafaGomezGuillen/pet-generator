import { Link } from "react-router-dom";
import { IonIcon } from "@ionic/react";
import {
  chevronForwardOutline,
  arrowUpOutline,
  logoGithub,
} from "ionicons/icons";
import {
  home,
  Icon,
  names,
  pets,
  tools,
  type Pet,
} from "../../components/catalog";
import { Shell } from "../../components/Shell";
import "./HomePage.css";

function Collection({ pet }: { pet: Pet }) {
  const [photo, ...extras] = tools[pet];
  const base = home + "/" + pet + "/";
  const compact: Record<string, string> = {
    gif: "GIFs",
    settings: "Customize",
    text: "Add text",
    breed: "By breed",
    video: "Videos",
  };
  return (
    <section className={"collection " + pet} aria-label={names[pet]}>
      <Link className="portrait" to={base + photo.slug}>
        <img alt="" src={import.meta.env.BASE_URL + "pets/" + pet + ".webp"} />
        <svg
          className="rays"
          viewBox="0 0 50 48"
          fill="none"
          stroke="currentColor"
          strokeWidth="5"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M7 35l15 3M15 12l14 13M37 5l3 13" />
        </svg>
        <h2>{names[pet]}</h2>
        <span className="cta">
          Random image <Icon name="arrow" />
        </span>
      </Link>
      <div className="choices">
        {extras.map(({ icon, label, slug, hint }) => (
          <Link key={slug} to={base + slug}>
            <span className="sr-only">{names[pet]} </span>
            <span className="tool-icon">
              <Icon name={icon} />
            </span>
            <span>
              <strong>
                <span className="full-label">{label}</span>
                <span className="short-label">{compact[icon]}</span>
              </strong>
              <small>{hint}</small>
            </span>
            <IonIcon aria-hidden="true" icon={chevronForwardOutline} />
          </Link>
        ))}
      </div>
    </section>
  );
}

export default function HomePage() {
  return (
    <Shell
      title={
        <>
          Choose your{" "}
          <span className="marked">
            pet
            <svg
              aria-hidden="true"
              viewBox="0 0 85 12"
              preserveAspectRatio="none"
            >
              <path
                fill="currentColor"
                d="M1 8Q34 -4 82 4Q89 8 79 9Q41 5 4 12Q0 12 1 8Z"
              />
            </svg>
          </span>
        </>
      }
      subtitle="Random photos, GIFs and videos."
    >
      <div className="collections">
        {pets.map((pet) => (
          <Collection key={pet} pet={pet} />
        ))}
      </div>
      <footer className="credits">
        <div>
          Powered by <a href="https://cataas.com/">Cataas</a>
          <span>·</span>
          <a href="https://dog.ceo/dog-api/">Dog API</a>
          <span>·</span>
          <a href="https://random.dog/">Random.dog</a>
        </div>
        <a href="https://github.com/RafaGomezGuillen/pet-generator">
          <IonIcon icon={logoGithub} aria-hidden="true" />
          View on GitHub
          <IonIcon icon={arrowUpOutline} aria-hidden="true" />
        </a>
      </footer>
    </Shell>
  );
}
