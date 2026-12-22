import {
  IonButtons,
  IonContent,
  IonHeader,
  IonMenuButton,
  IonPage,
  IonToolbar,
} from "@ionic/react";
import type { ReactNode } from "react";
import { Brand } from "./menu/Menu";
import { OfflineBanner } from "../api/status";

export function Shell({
  title,
  subtitle,
  children,
  back,
  layout,
}: {
  title: ReactNode;
  subtitle?: string;
  children: ReactNode;
  back?: ReactNode;
  layout?: "gallery" | "editor" | "video";
}) {
  return (
    <IonPage>
      <IonHeader className="mobile-header ion-no-border">
        <IonToolbar>
          {back && <IonButtons slot="start">{back}</IonButtons>}
          <IonButtons slot="end">
            <IonMenuButton aria-label="Open menu" />
          </IonButtons>
          <div className={back ? "" : "home-brand"}>
            <Brand />
          </div>
        </IonToolbar>
      </IonHeader>
      <IonContent>
        <main className={layout ? "wrap generator " + layout : "wrap"}>
          <div className="intro">
            <h1>{title}</h1>
            {subtitle && <p>{subtitle}</p>}
          </div>
          <OfflineBanner />
          {children}
        </main>
      </IonContent>
    </IonPage>
  );
}
