import {
  IonApp,
  IonRouterOutlet,
  IonSplitPane,
  setupIonicReact,
} from "@ionic/react";
import React, { useState, useEffect } from "react";
import { IonReactRouter } from "@ionic/react-router";
import { Navigate, Route } from "react-router-dom";
import { Network } from "@capacitor/network";

import Menu from "./components/menu/Menu";

/* Pages */
import HomePage from "./pages/home/HomePage";

/* Cat Pages */
import CatImageGenerator from "./pages/cat/image-generator/CatImageGenerator";
import CatGifGenerator from "./pages/cat/gif-generator/CatGifGenerator";
import CatImageTextGenerator from "./pages/cat/image-text-generator/CatImageTextGenerator";
import CatCustomImageGenerator from "./pages/cat/custom-image-generator/CatCustomImageGenerator";

/* Dog Pages */
import DogImageGenerator from "./pages/dog/image-generator/DogImageGenerator";
import DogGifGenerator from "./pages/dog/gif-generator/DogGifGenerator";
import DogVideoGenerator from "./pages/dog/video-generator/DogVideoGenerator";
import DogImageGeneratorByBreed from "./pages/dog/image-generator-by-breed/DogImageGeneratorByBreed";

/* Core CSS required for Ionic components to work properly */
import "@ionic/react/css/core.css";

/* Basic CSS for apps built with Ionic */
import "@ionic/react/css/normalize.css";
import "@ionic/react/css/structure.css";
import "@ionic/react/css/typography.css";

/* Theme variables */
import "./theme/variables.css";

setupIonicReact();

const App: React.FC = () => {
  const [networkState, setNetworkState] = useState(true);
  const [networkStateCataas, setNetworkStateCataas] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    Network.getStatus()
      .then(({ connected }) => {
        if (!signal.aborted) setNetworkState(connected);
      })
      .catch(() => {
        if (!signal.aborted) setNetworkState(navigator.onLine);
      });

    fetch("https://cataas.com/cat", { signal: controller.signal })
      .then((response) => {
        if (!signal.aborted) setNetworkStateCataas(response.ok);
      })
      .catch(() => {
        if (!signal.aborted) setNetworkStateCataas(false);
      });
    return () => controller.abort();
  }, []);

  return (
    <IonApp>
      <IonReactRouter>
        <IonSplitPane contentId="main">
          <Menu networkStatusCataas={networkStateCataas} />
          <IonRouterOutlet id="main">
            <Route
              path="/"
              element={<Navigate to="/pet-generator" replace />}
            />
            <Route
              path="/pet-generator"
              element={
                <HomePage
                  networkStatus={networkState}
                  networkStatusCataas={networkStateCataas}
                />
              }
            />
            {/* Ionic inspects every child as a route, including null placeholders. */}
            {networkStateCataas
              ? [
                  <Route
                    key="cat-image"
                    path="/pet-generator/cat/image-generator"
                    element={<CatImageGenerator />}
                  />,
                  <Route
                    key="cat-gif"
                    path="/pet-generator/cat/gif-generator"
                    element={<CatGifGenerator />}
                  />,
                  <Route
                    key="cat-text"
                    path="/pet-generator/cat/image-text-generator"
                    element={<CatImageTextGenerator />}
                  />,
                  <Route
                    key="cat-custom"
                    path="/pet-generator/cat/custom-image-generator"
                    element={<CatCustomImageGenerator />}
                  />,
                ]
              : []}
            <Route
              path="/pet-generator/dog/image-generator"
              element={<DogImageGenerator />}
            />
            <Route
              path="/pet-generator/dog/gif-generator"
              element={<DogGifGenerator />}
            />
            <Route
              path="/pet-generator/dog/video-generator"
              element={<DogVideoGenerator />}
            />
            <Route
              path="/pet-generator/dog/image-generator-by-breed"
              element={<DogImageGeneratorByBreed />}
            />
          </IonRouterOutlet>
        </IonSplitPane>
      </IonReactRouter>
    </IonApp>
  );
};

export default App;
