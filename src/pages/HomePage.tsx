import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Header } from '../components/navigation/Header';
import { Footer } from '../components/navigation/Footer';
import { CategoryNav } from '../components/navigation/CategoryNav';
import { FeaturedCard } from '../components/cards/FeaturedCard';
import { ExperimentCard } from '../components/cards/ExperimentCard';
import { AmbientBackground } from '../components/ambient/AmbientBackground';
import { CommandPalette } from '../components/navigation/CommandPalette';
import { SearchModal } from '../components/navigation/SearchModal';
import { CustomCursor } from '../components/cursor/CustomCursor';
import { DynamicHeroTitle } from '../components/home/DynamicHeroTitle';
import { HeroInteractiveBar } from '../components/home/HeroInteractiveBar';
import { CategoryId, ExperimentMetadata } from '../types/experiment';
import experimentsData from '../data/experiments.json';
import { useUserStore } from '../state/useUserStore';
import { sound } from '../utils/sound';
import { Compass, Sparkles, FilterX, Layers } from 'lucide-react';

export const HomePage: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<CategoryId>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterFavoritesOnly, setFilterFavoritesOnly] = useState<boolean>(false);
  const favorites = useUserStore((s) => s.favorites);

  const experiments = experimentsData as ExperimentMetadata[];
  const featuredExp = experiments.find((e) => e.featured) || experiments[0];

  const filteredExperiments = useMemo(() => {
    return experiments.filter((exp) => {
      // Category filter
      if (activeCategory !== 'all' && exp.category !== activeCategory) {
        return false;
      }

      // Favorites filter
      if (filterFavoritesOnly && !favorites.includes(exp.id)) {
        return false;
      }

      // Search query filter
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const matchesTitle = exp.title.toLowerCase().includes(query);
        const matchesDesc = exp.description.toLowerCase().includes(query);
        const matchesCategory = exp.category.toLowerCase().includes(query);
        const matchesTags = exp.tags.some((t) => t.toLowerCase().includes(query));
        if (!matchesTitle && !matchesDesc && !matchesCategory && !matchesTags) {
          return false;
        }
      }

      return true;
    });
  }, [experiments, activeCategory, filterFavoritesOnly, favorites, searchQuery]);

  const handleResetFilters = () => {
    sound.playPop();
    setActiveCategory('all');
    setSearchQuery('');
    setFilterFavoritesOnly(false);
  };

  const showFeaturedHero =
    activeCategory === 'all' &&
    !filterFavoritesOnly &&
    !searchQuery.trim();

  return (
    <div className="relative min-h-screen bg-background text-foreground flex flex-col font-sans selection:bg-accent-blue selection:text-white">
      {/* Custom Cursor System */}
      <CustomCursor />

      {/* Interactive Physics & Colorful Shockwaves Ambient Background */}
      <AmbientBackground />

      {/* Top Header Bar */}
      <Header />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-16 relative z-10 space-y-8">
        {/* Dynamic Interactive Morphing Hero Section */}
        <DynamicHeroTitle />

        {/* Hero Interactive Jump Pills, Search Input & Quick Controls */}
        <HeroInteractiveBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          activeCategory={activeCategory}
          onSelectCategory={setActiveCategory}
          totalResults={filteredExperiments.length}
          filterFavoritesOnly={filterFavoritesOnly}
          onToggleFavoritesOnly={() => setFilterFavoritesOnly((prev) => !prev)}
        />

        {/* Featured Showcase Hero (when in default explore mode) */}
        {showFeaturedHero && <FeaturedCard experiment={featuredExp} />}

        {/* Category Filter Controls & Header */}
        <div className="space-y-4 pt-2">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-text-muted flex items-center gap-2 font-mono">
              <Compass className="w-4 h-4 text-accent-blue" />
              <span>Explore Experiments</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-secondary text-foreground font-semibold">
                {filteredExperiments.length} of {experiments.length}
              </span>
            </h3>

            {(searchQuery || filterFavoritesOnly || activeCategory !== 'all') && (
              <button
                onClick={handleResetFilters}
                className="text-xs font-semibold text-accent-blue hover:underline flex items-center gap-1"
              >
                <FilterX className="w-3.5 h-3.5" /> Clear Filters
              </button>
            )}
          </div>

          <CategoryNav
            activeCategory={activeCategory}
            onSelectCategory={(cat) => {
              setActiveCategory(cat);
            }}
          />
        </div>

        {/* Dynamic Responsive Project Cards Grid */}
        {filteredExperiments.length > 0 ? (
          <motion.div
            layout
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8"
          >
            <AnimatePresence>
              {filteredExperiments.map((exp, index) => (
                <ExperimentCard key={exp.id} experiment={exp} index={index} />
              ))}
            </AnimatePresence>
          </motion.div>
        ) : (
          /* Empty State */
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="py-16 text-center space-y-4 bg-card/40 rounded-3xl border border-dashed border-border p-8"
          >
            <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mx-auto text-2xl">
              🔍
            </div>
            <div className="space-y-1">
              <h4 className="text-lg font-bold text-foreground">No experiments found</h4>
              <p className="text-sm text-text-secondary max-w-sm mx-auto">
                No simulations matched your current search or filter criteria.
              </p>
            </div>
            <button
              onClick={handleResetFilters}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-foreground text-background font-bold text-xs shadow-md hover:scale-105 active:scale-95 transition-all"
            >
              <Sparkles className="w-3.5 h-3.5" /> Reset All Filters
            </button>
          </motion.div>
        )}
      </main>

      {/* Global Modals & Footer */}
      <CommandPalette />
      <SearchModal />
      <Footer />
    </div>
  );
};

export default HomePage;
