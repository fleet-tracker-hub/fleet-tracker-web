import { AppProviders, QueryProvider } from '@fleet-tracker-web/ui';
import { FleetMap } from "./app/FleetMap";

export function App() {
  return (
      <AppProviders>
          <QueryProvider>
              <FleetMap />
          </QueryProvider>
      </AppProviders>
  );
}

export default App;
