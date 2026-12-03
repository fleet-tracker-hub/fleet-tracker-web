import { Container } from '@mantine/core';
import { AppProviders } from '@fleet-tracker-web/ui';
import { QueuePage } from './QueuePage';

export function App() {
    return (
        <AppProviders>
            <Container size="lg" py="lg">
                <QueuePage />
            </Container>
        </AppProviders>
    );
}

export default App;