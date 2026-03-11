import { RouterProvider } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { router } from "./router/Router";
import ErrorBoundary from "antd/es/alert/ErrorBoundary";
import "./App.css"
import { ModeProvider } from "./Utils/ModeContext";
import { Toaster } from 'sonner';


const queryClient = new QueryClient();


export default function App() {
  return (
    <ModeProvider
      defaultMode="Test"
      persistKey="myAppMode"
    >
      <Toaster position="bottom-center" richColors />
      <ErrorBoundary>
        <QueryClientProvider client={queryClient}>
          <RouterProvider router={router} />
        </QueryClientProvider>
      </ErrorBoundary>
    </ModeProvider>
  );
}
