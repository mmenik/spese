import {
  IonApp,
  IonContent,
  IonHeader,
  IonPage,
  IonRouterOutlet,
  IonTitle,
  IonToolbar,
  setupIonicReact,
} from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { Navigate, Route, Routes } from 'react-router-dom';

setupIonicReact();

// Segnaposto della fase 1. Login, modulo e scansione arrivano nelle fasi 3 e 4.
export function App() {
  return (
    <IonApp>
      <IonReactRouter>
        <IonRouterOutlet>
          <Routes>
            <Route
              path="/"
              element={
                <IonPage>
                  <IonHeader>
                    <IonToolbar>
                      <IonTitle>Spese</IonTitle>
                    </IonToolbar>
                  </IonHeader>
                  <IonContent className="ion-padding">
                    <p>App mobile in costruzione.</p>
                  </IonContent>
                </IonPage>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </IonRouterOutlet>
      </IonReactRouter>
    </IonApp>
  );
}
