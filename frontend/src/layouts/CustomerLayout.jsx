import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { NavBar } from '../components/NavBar';
import { Sidebar } from '../components/Sidebar';

export const CustomerLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-br from-[#F5F7FA] via-[#F8FAFC] to-[#EEF2F7] dark:from-[#060F1D] dark:via-[#081426] dark:to-[#0B192C]">
      <NavBar onToggleSidebar={() => setSidebarOpen((prev) => !prev)} />
      <div className="flex flex-1">
        <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="mx-auto max-w-6xl"
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
};

export default CustomerLayout;
