import { QueryClient } from "@tanstack/react-query";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry(failureCount, error) {
        if (failureCount <= 1) {
          return true;
        }
        return false;
      },
    },
  },
});

export { queryClient };
