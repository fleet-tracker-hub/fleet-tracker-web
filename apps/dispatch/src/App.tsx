import { Container } from '@mantine/core';
import { AppProviders } from '@fleet-tracker-web/ui';
import { DispatchShell } from './app/DispatchShell';

export function App() {
    return (
        <AppProviders>
            <Container size="lg" py="lg">
                <DispatchShell />
            </Container>
        </AppProviders>
    );
}

export default App;