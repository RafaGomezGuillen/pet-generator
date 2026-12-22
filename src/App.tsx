import {
  IonApp,
  IonRouterOutlet,
  IonSplitPane,
  setupIonicReact,
} from "@ionic/react";
import React from "react";
import { IonReactRouter } from "@ionic/react-router";
import { Navigate, Route } from "react-router-dom";
import { NetworkProvider } from "./api/status";
import { ThemeProvider } from "./components/Appearance";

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

setupIonicReact({
  animated: !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
});

const App: React.FC = () => (
  <ThemeProvider>
    <NetworkProvider>
      <IonApp>
        <IonReactRouter>
          <IonSplitPane contentId="main">
            <Menu />
            <IonRouterOutlet id="main">
              <Route
                path="/"
                element={<Navigate to="/pet-generator" replace />}
              />
              <Route path="/pet-generator" element={<HomePage />} />
              <Route
                path="/pet-generator/cat/image-generator"
                element={<CatImageGenerator />}
              />
              <Route
                path="/pet-generator/cat/gif-generator"
                element={<CatGifGenerator />}
              />
              <Route
                path="/pet-generator/cat/image-text-generator"
                element={<CatImageTextGenerator />}
              />
              <Route
                path="/pet-generator/cat/custom-image-generator"
                element={<CatCustomImageGenerator />}
              />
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
    </NetworkProvider>
  </ThemeProvider>
);

export default App;
