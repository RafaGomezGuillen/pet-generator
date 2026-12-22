import paw from "../../assets/paw.svg?inline";
import {
  IonContent,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonListHeader,
  IonMenu,
  IonMenuToggle,
} from "@ionic/react";
import { useLocation, Link } from "react-router-dom";
import {
  logoInstagram,
  logoGithub,
  logoLinkedin,
  closeOutline,
} from "ionicons/icons";
import { home, Icon, names, pets, tools, type SymbolName } from "../catalog";
import { ThemeControl } from "../Appearance";
import "./Menu.css";

const socials = [
  ["GitHub", "https://github.com/RafaGomezGuillen", logoGithub],
  [
    "LinkedIn",
    "https://www.linkedin.com/in/rafael-gomez-guillen/",
    logoLinkedin,
  ],
  ["Instagram", "https://www.instagram.com/rafagomez.jpg/", logoInstagram],
];

export function Brand() {
  return (
    <Link className="brand" to={home}>
      <img src={paw} alt="" width="34" height="34" />
      Pet Generator
    </Link>
  );
}

export default function Menu() {
  const pathname = useLocation().pathname.replace(/\/$/, "");

  function entry(url: string, label: string, icon: SymbolName) {
    const active = pathname === url;
    return (
      <IonMenuToggle key={url} autoHide={false}>
        <IonItem
          routerLink={url}
          routerDirection="none"
          lines="none"
          detail={false}
          aria-current={active ? "page" : undefined}
          className={active ? "selected" : ""}
        >
          <Icon name={icon} />
          <IonLabel>{label}</IonLabel>
        </IonItem>
      </IonMenuToggle>
    );
  }

  return (
    <IonMenu contentId="main" type="overlay" aria-label="Main menu">
      <IonContent>
        <div className="menu-body">
          <div className="menu-heading">
            <IonMenuToggle autoHide={false}>
              <Brand />
            </IonMenuToggle>
            <IonMenuToggle>
              <button aria-label="Close menu">
                <IonIcon icon={closeOutline} aria-hidden="true" />
              </button>
            </IonMenuToggle>
          </div>
          <nav aria-label="Generators">
            {entry(home, "Home", "home")}
            {pets.map((pet) => (
              <IonList key={pet} aria-label={names[pet]}>
                <IonListHeader>{names[pet]}</IonListHeader>
                {tools[pet].map(({ label, slug, icon }) =>
                  entry(home + "/" + pet + "/" + slug, label, icon),
                )}
              </IonList>
            ))}
          </nav>
          <ThemeControl />
          <div className="socials">
            {socials.map(([name, url, icon]) => (
              <a key={url} href={url} aria-label={name} title={name}>
                <IonIcon icon={icon} aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
      </IonContent>
    </IonMenu>
  );
}
