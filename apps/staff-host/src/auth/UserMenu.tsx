import { useAuth } from 'react-oidc-context';
import { Badge, Button, Group, Menu, Text } from '@mantine/core';
import { displayName, rolesFromUser } from './oidc';

export function UserMenu() {
  const auth = useAuth();
  const roles = rolesFromUser(auth.user);

  return (
    <Menu position="bottom-end" withinPortal>
      <Menu.Target>
        <Button variant="subtle" color="gray">
          <Group gap="xs" wrap="nowrap">
            <Text size="sm" fw={500}>
              {displayName(auth.user)}
            </Text>
            {roles.map((role) => (
              <Badge key={role} size="sm" variant="light">
                {role}
              </Badge>
            ))}
          </Group>
        </Button>
      </Menu.Target>
      <Menu.Dropdown>
        <Menu.Item onClick={() => void auth.signoutRedirect()}>Sign out</Menu.Item>
      </Menu.Dropdown>
    </Menu>
  );
}
