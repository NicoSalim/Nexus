import { Navbar } from '@/components/sections/Navbar';
import { HeroSection } from '@/components/sections/HeroSection';
import { ConfiguratorSection } from '@/components/sections/ConfiguratorSection';
import { ProjectsSection } from '@/components/sections/ProjectsSection';
import { FooterSection } from '@/components/sections/FooterSection';

function App() {
  return (
    <div className="relative min-h-screen bg-obsidian-800">
      {/* Ambient background layers */}
      <div className="ambient-glow" />
      <div className="noise-overlay" />

      {/* Content */}
      <Navbar />
      <main className="relative z-10">
        <HeroSection />
        <ConfiguratorSection />
        <ProjectsSection />
      </main>
      <FooterSection />
    </div>
  );
}

export default App;
