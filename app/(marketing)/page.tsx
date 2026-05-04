import { Hero } from "./_components/hero";
import { Problem } from "./_components/problem";
import { Solution } from "./_components/solution";
import { HowItWorks } from "./_components/how-it-works";
import { UseCases } from "./_components/use-cases";
import { ProductShowcase } from "./_components/product-showcase";
import { Benefits } from "./_components/benefits";
import { SocialProof } from "./_components/social-proof";
import { Pricing } from "./_components/pricing";
import { FinalCTA } from "./_components/final-cta";
import { Footer } from "./_components/footer";

const MarketingPage = () => {
  return (
    <div className="min-h-full flex flex-col dark:bg-[#1F1F1F]">
      <main className="flex-1">
        <Hero />
        <Problem />
        <Solution />
        <HowItWorks />
        <UseCases />
        <ProductShowcase />
        <Benefits />
        <SocialProof />
        <Pricing />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
}

export default MarketingPage;
