import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRightIcon } from 'lucide-react';
import { MetaTags } from '../components/MetaTags';

export function NotFound() {
  return (
    <div className="min-h-screen bg-brand-ivory flex flex-col items-center justify-center px-6 text-center">
      <MetaTags title="Page Not Found" />
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}>

        <div
          className="font-serif text-brand-rose leading-none mb-6 select-none"
          style={{ fontSize: 'clamp(120px, 20vw, 200px)' }}>
          404
        </div>

        <h1 className="font-serif text-3xl md:text-4xl text-brand-brown mb-3">
          This page wandered off.
        </h1>
        <p className="text-brand-taupe text-lg mb-10 max-w-md mx-auto">
          It might have been moved, or perhaps it never existed.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            to="/"
            className="px-8 py-4 bg-brand-rose text-brand-ivory rounded text-sm font-medium hover:bg-brand-brown transition-colors">
            Back to Home
          </Link>
          <Link
            to="/shop"
            className="flex items-center gap-2 px-8 py-4 border border-brand-brown text-brand-brown rounded text-sm font-medium hover:bg-brand-brown hover:text-brand-ivory transition-colors">
            Explore Products <ArrowRightIcon className="w-4 h-4" />
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
