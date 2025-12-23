import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Navigation } from "@/components/Navigation";
import Index from "./pages/Index";
import Dashboard from "./pages/Dashboard";
import Forecasts from "./pages/Forecasts";
import RiskAnalyzer from "./pages/RiskAnalyzer";
import Reallocation from "./pages/Reallocation";
import Simulator from "./pages/Simulator";
import Explainability from "./pages/Explainability";
import Sustainability from "./pages/Sustainability";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Navigation />
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/forecasts" element={<Forecasts />} />
          <Route path="/risk-analyzer" element={<RiskAnalyzer />} />
          <Route path="/reallocation" element={<Reallocation />} />
          <Route path="/simulator" element={<Simulator />} />
          <Route path="/explainability" element={<Explainability />} />
          <Route path="/sustainability" element={<Sustainability />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
