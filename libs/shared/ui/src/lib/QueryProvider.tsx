import { useContext, useState, type ReactNode } from 'react';
import {
  QueryClient,
  QueryClientContext,
  QueryClientProvider,
} from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';

function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: 1,
        refetchOnWindowFocus: false,
      },
    },
  });
}
export function QueryProvider({ children }: { children: ReactNode }) {
  const parentClient = useContext(QueryClientContext);
  const [ownClient] = useState(createQueryClient);

  if (parentClient) return <>{children}</>;

  return (
      <QueryClientProvider client={ownClient}>
        {children}
        {import.meta.env.DEV && <ReactQueryDevtools initialIsOpen={false} />}
      </QueryClientProvider>
  );
}

