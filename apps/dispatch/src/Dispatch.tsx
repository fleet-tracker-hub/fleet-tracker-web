import { Container } from '@mantine/core';
import { DispatchShell } from './app/DispatchShell';

export default function Dispatch() {
    return (
        <Container size="lg" py="lg">
            <DispatchShell />
        </Container>
    );
}