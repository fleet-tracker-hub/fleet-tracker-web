import { useEffect, type ReactNode } from 'react';
import { useAuth } from 'react-oidc-context';
import { Alert, Button, Center, Loader, Paper, Stack, Text, Title } from '@mantine/core';

// Renders `children` only for a signed-in user. Otherwise shows a Sign in
// button (no auto-redirect, so sign-out and errors never loop).
export function AuthGate({ children }: { children: ReactNode }) {
  const auth = useAuth();
  const { events, removeUser } = auth;

  // Access token ran out: drop the session so the gate shows Sign in again.
  useEffect(() => events.addAccessTokenExpired(() => void removeUser()), [events, removeUser]);

  if (auth.isLoading) {
    return (
      <Center h="100vh">
        <Loader />
      </Center>
    );
  }

  if (auth.isAuthenticated) return <>{children}</>;

  return (
    <Center h="100vh" p="md">
      <Paper withBorder shadow="sm" p="xl" w={380}>
        <Stack>
          <Title order={3}>Peach Line Courier · Staff</Title>
          <Text c="dimmed" size="sm">
            Sign in with your staff account to continue.
          </Text>
          {auth.error && (
            <Alert color="red" title="Sign-in problem">
              {auth.error.message}
            </Alert>
          )}
          <Button onClick={() => void auth.signinRedirect()}>Sign in</Button>
        </Stack>
      </Paper>
    </Center>
  );
}
