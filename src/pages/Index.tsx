import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, BarChart3, TrendingUp, Recycle, Sparkles } from "lucide-react";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-primary opacity-10"></div>
        <div className="container mx-auto px-6 py-24 relative">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary mb-6">
              <Sparkles className="w-4 h-4" />
              <span className="text-sm font-medium">AI-Powered Supply Chain Intelligence</span>
            </div>
            <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-primary bg-clip-text text-transparent">
              Waste-to-Value Optimizer
            </h1>
            <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
              Transform surplus inventory into profit with intelligent AI-driven reallocation.
              Prevent waste, minimize overstocking, and ensure sustainable inventory flow.
            </p>
            <div className="flex gap-4 justify-center">
              <Link to="/dashboard">
                <Button size="lg" className="gap-2">
                  View Dashboard <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Button size="lg" variant="outline">
                Learn More
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Workflow Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-12">How It Works</h2>
          <div className="grid md:grid-cols-6 gap-4 max-w-6xl mx-auto items-center">
            <WorkflowStep icon={BarChart3} title="Data" />
            <ArrowRight className="w-8 h-8 text-muted-foreground mx-auto hidden md:block" />
            <WorkflowStep icon={TrendingUp} title="Forecast" />
            <ArrowRight className="w-8 h-8 text-muted-foreground mx-auto hidden md:block" />
            <WorkflowStep icon={Recycle} title="Optimize" />
            <ArrowRight className="w-8 h-8 text-muted-foreground mx-auto hidden md:block" />
            <WorkflowStep icon={Sparkles} title="Recover Value" />
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-12">Key Features</h2>
          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            <FeatureCard
              title="Demand Forecasting"
              description="Predict regional demand with polynomial regression and seasonal analysis"
              gradient="from-blue-500 to-cyan-500"
              to="/forecasts"
            />
            <FeatureCard
              title="Risk Detection"
              description="Identify overstock risks in real-time with AI-powered probability scoring"
              gradient="from-orange-500 to-red-500"
              to="/risk-analyzer"
            />
            <FeatureCard
              title="Smart Reallocation"
              description="Optimize inventory transfers across locations to maximize recovered value"
              gradient="from-green-500 to-emerald-500"
              to="/reallocation"
            />
            <FeatureCard
              title="Financial Impact"
              description="Quantify expected recovery and ROI for every recommended action"
              gradient="from-purple-500 to-pink-500"
              to="/dashboard"
            />
            <FeatureCard
              title="AI Explainability"
              description="Understand decision drivers with feature importance analysis"
              gradient="from-indigo-500 to-blue-500"
              to="/explainability"
            />
            <FeatureCard
              title="Sustainability Tracking"
              description="Monitor waste reduction and CO₂ savings from optimized operations"
              gradient="from-teal-500 to-green-500"
              to="/sustainability"
            />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-primary text-white">
        <div className="container mx-auto px-6 text-center">
          <h2 className="text-4xl font-bold mb-6">
            Turning Waste into Worth through Intelligent Supply Chains
          </h2>
          <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto">
            Join leading companies in preventing inventory waste and recovering millions in lost value
          </p>
          <Link to="/dashboard">
            <Button size="lg" variant="secondary" className="gap-2">
              Get Started <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
};

const WorkflowStep = ({ icon: Icon, title }: { icon: any; title: string }) => (
  <div className="flex flex-col items-center gap-3 p-6 bg-card rounded-lg shadow-sm border">
    <div className="w-12 h-12 rounded-full bg-gradient-primary flex items-center justify-center">
      <Icon className="w-6 h-6 text-white" />
    </div>
    <span className="font-medium text-sm">{title}</span>
  </div>
);

const FeatureCard = ({ title, description, gradient, to }: { title: string; description: string; gradient: string; to: string }) => (
  <Link to={to} aria-label={`${title} - Learn more`} className="block group">
    <div className="p-6 bg-card rounded-lg shadow-sm border hover:shadow-md transition-shadow">
      <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${gradient} mb-4 flex items-center justify-center`}>
        <Sparkles className="w-6 h-6 text-white" />
      </div>
      <h3 className="text-xl font-semibold mb-1 group-hover:underline">{title}</h3>
      <p className="text-muted-foreground mb-3">{description}</p>
      <span className="text-sm text-primary inline-flex items-center gap-1">
        Explore <ArrowRight className="w-4 h-4" />
      </span>
    </div>
  </Link>
);

export default Index;
