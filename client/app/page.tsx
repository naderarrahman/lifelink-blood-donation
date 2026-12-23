import { BloodGroupsSection } from "@/components/home/BloodGroupsSection";
import { FeaturedRequestsSection } from "@/components/home/FeaturedRequestsSection";
import { HowItWorksSection } from "@/components/home/HowItWorksSection";
import { BecomeDonorSection } from "@/components/home/BecomeDonorSection";
import { FAQSection } from "@/components/home/FAQSection";
import { HeroSection } from "@/components/home/HeroSections";
import { ContactForm } from "@/components/ContactForm";

export default function HomePage() {
  return (
    <main>
      <HeroSection />
      <BloodGroupsSection />
      <FeaturedRequestsSection />
      <HowItWorksSection />
      <BecomeDonorSection />
      <FAQSection />
      <ContactForm />
    </main>
  );
}