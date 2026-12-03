import { AppProviders } from '@fleet-tracker-web/ui';
import { FleetMap } from "./app/FleetMap";

export function App() {
  return (
      <AppProviders>
          <FleetMap />
      </AppProviders>
  );
}

export default App;
