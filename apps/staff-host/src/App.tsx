import { Component, Suspense, useState, type ReactNode } from 'react';
import { lazyProvider } from './mf';
import { AppShell, Group, SegmentedControl, Title } from '@mantine/core';
import { AppProviders, QueryProvider } from '@fleet-tracker-web/ui';
import { AuthGate } from './auth/AuthGate';
import { UserMenu } from './auth/UserMenu';

// ProviderBoundary catches the lazy() rejection that fires when a provider's
// remoteEntry.js can't be fetched (provider not running, network error,
// etc.). Without it any one missing provider unmounts the whole consumer
// tree. React has no built-in functional error boundary so this is a class.
// Wrap each <ProviderBoundary> in your router of choice if you need routing.
class ProviderBoundary extends Component<
  { children: ReactNode; name: string },
  { error: Error | null }
> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <div role="alert">
          <p>
            Provider &quot;{this.props.name}&quot; unavailable:{' '}
            {this.state.error.message}
          </p>
        </div>
      );
    }
    return (
      <Suspense fallback={<p>Loading {this.props.name}...</p>}>
        {this.props.children}
      </Suspense>
    );
  }
}

const DispatchRemote = lazyProvider('dispatch', 'Dispatch');
const MapRemote = lazyProvider('map', 'App');
export function App() {
    const [view, setView] = useState(() => window.location.hash.slice(1) || 'dispatch');
    const changeView = (v: string) => { window.location.hash = v; setView(v); };
    return (
        <AppProviders>
            <QueryProvider>
                <AuthGate>
                    <AppShell header={{ height: 56 }} padding="md">
                        <AppShell.Header>
                            <Group h="100%" px="md" justify="space-between">
                                <Title order={4}>Peach Line Courier · Staff</Title>
                                <SegmentedControl
                                    value={view}
                                    onChange={changeView}
                                    data={[{ label: 'Dispatch', value: 'dispatch' }, { label: 'Map', value: 'map' }]}
                                />
                                <UserMenu />
                            </Group>
                        </AppShell.Header>
                        <AppShell.Main>
                            {view === 'dispatch' ? (
                                <ProviderBoundary name="dispatch"><DispatchRemote /></ProviderBoundary>
                            ) : (
                                <ProviderBoundary name="map"><MapRemote /></ProviderBoundary>
                            )}
                        </AppShell.Main>
                    </AppShell>
                </AuthGate>
            </QueryProvider>
        </AppProviders>
    );
}
export default App;