import { IonApp, IonRouterOutlet, setupIonicReact } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { Navigate, Route, Routes } from 'react-router-dom';
import { PaginaPrincipale } from './components/PaginaPrincipale';

setupIonicReact();

// Il modulo di inserimento e la scansione arrivano nelle fasi 3 e 4.
export function App() {
  return (
    <IonApp>
      <IonReactRouter>
        <IonRouterOutlet>
          <Routes>
            <Route path="/" element={<PaginaPrincipale />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </IonRouterOutlet>
      </IonReactRouter>
    </IonApp>
  );
}
