import { motion } from 'motion/react';
import Hero from '../sections/Hero';
import ServicesSection from '../sections/Services';
import EngineeringProcess from '../sections/EngineeringProcess';
import ProjectsSection from '../sections/Projects';
import ContactCTA from '../sections/Contact';

export default function Home() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Hero />
      <ServicesSection showHeader />
      <EngineeringProcess />
      <ProjectsSection featuredOnly />
      <ContactCTA />
    </motion.div>
  );
}

