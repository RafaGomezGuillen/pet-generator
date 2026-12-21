import React, { useState } from "react";
import {
  IonContent,
  IonHeader,
  IonPage,
  IonTitle,
  IonToolbar,
  IonButtons,
  IonMenuButton,
  IonButton,
} from "@ionic/react";
import { randomMedia } from "../../../api/dog/dog";

const DogVideoGenerator: React.FC = () => {
  const [failed, setFailed] = useState(false);
  const [videoUrl, setVideoUrl] = useState(
    "https://random.dog/01289c3d-5668-45b9-8c32-42eb9135e04c.mp4"
  );

  const generateRandomDogVideo = async () => {
    try {
      const [url] = await randomMedia("mp4", 1);
      setFailed(!url);
      if (url) setVideoUrl(url);
    } catch {
      setFailed(true);
    }
  };

  return (
    <>
      <IonPage>
        <IonHeader>
          <IonToolbar>
            <IonButtons slot="start">
              <IonMenuButton />
            </IonButtons>
            <IonTitle>Video Generator</IonTitle>
          </IonToolbar>
        </IonHeader>

        <IonContent fullscreen className="dog-video-generator">
          {failed && (
            <p role="alert">Could not load video. Please try again.</p>
          )}
          <div className="dog-generator-img-container">
            <video src={videoUrl} controls autoPlay></video>
            <div className="dog-generator-img-container-button">
              <IonButton onClick={generateRandomDogVideo}>
                Generate Video
              </IonButton>
            </div>
          </div>
        </IonContent>
      </IonPage>
    </>
  );
};

export default DogVideoGenerator;
