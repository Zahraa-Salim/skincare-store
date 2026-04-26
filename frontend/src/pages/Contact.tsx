import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MailIcon, ClockIcon, PhoneIcon, MapPinIcon } from 'lucide-react';
import { useToast } from '../contexts/ToastContext';
import api from '../api/client';
import { MetaTags } from '../components/MetaTags';
const sectionVariants = {
  hidden: {
    opacity: 0,
    y: 20
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: [0.22, 1, 0.36, 1],
      staggerChildren: 0.1
    }
  }
};
const itemVariants = {
  hidden: {
    opacity: 0,
    y: 20
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: [0.22, 1, 0.36, 1]
    }
  }
};
export function Contact() {
  const { addToast } = useToast();
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });

  const messageLength = formData.message.length;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/api/contact/', formData);
      setIsSubmitted(true);
      setFormData({ name: '', email: '', subject: '', message: '' });
    } catch {
      addToast({ type: 'error', title: 'Send failed', message: 'Please try again later.' });
    } finally {
      setSubmitting(false);
    }
  };
  return (
    <div className="min-h-screen bg-brand-ivory pt-24">
      <MetaTags title="Contact Us" description="Get in touch with the Naturals by Earth team — we'd love to hear from you." />
      {/* Page Header */}
      <div className="bg-brand-espresso py-20 md:py-28 text-center px-6">
        <motion.h1
          initial={{
            opacity: 0,
            y: 20
          }}
          animate={{
            opacity: 1,
            y: 0
          }}
          transition={{
            duration: 0.8,
            ease: [0.22, 1, 0.36, 1]
          }}
          className="font-serif text-4xl md:text-[52px] text-brand-ivory">
          
          We're here for your skin.
        </motion.h1>
      </div>

      <div className="max-w-[1100px] mx-auto px-6 md:px-10 py-20">
        <div className="flex flex-col md:flex-row gap-16 md:gap-24">
          {/* Left Column - Info */}
          <motion.div
            className="w-full md:w-[45%] relative"
            variants={sectionVariants}
            initial="hidden"
            animate="visible">
            
            <div className="space-y-10">
              <motion.div
                variants={itemVariants}
                className="flex items-start gap-4">
                
                <div className="w-10 h-10 rounded-full bg-brand-blush flex items-center justify-center shrink-0">
                  <MailIcon className="w-5 h-5 text-brand-rose" />
                </div>
                <div>
                  <h3 className="font-serif text-xl text-brand-brown mb-1">
                    Email Us
                  </h3>
                  <a
                    href="mailto:hello@lumiereskin.com"
                    className="text-brand-taupe hover:text-brand-rose transition-colors">
                    
                    hello@lumiereskin.com
                  </a>
                </div>
              </motion.div>

              <motion.div
                variants={itemVariants}
                className="flex items-start gap-4">
                
                <div className="w-10 h-10 rounded-full bg-brand-blush flex items-center justify-center shrink-0">
                  <ClockIcon className="w-5 h-5 text-brand-rose" />
                </div>
                <div>
                  <h3 className="font-serif text-xl text-brand-brown mb-1">
                    Response Time
                  </h3>
                  <p className="text-brand-taupe">Within 24 hours</p>
                </div>
              </motion.div>

              <motion.div
                variants={itemVariants}
                className="flex items-start gap-4">
                
                <div className="w-10 h-10 rounded-full bg-brand-blush flex items-center justify-center shrink-0">
                  <PhoneIcon className="w-5 h-5 text-brand-rose" />
                </div>
                <div>
                  <h3 className="font-serif text-xl text-brand-brown mb-1">
                    Skincare Hotline
                  </h3>
                  <p className="text-brand-taupe">Mon–Fri 9am–6pm CET</p>
                </div>
              </motion.div>

              <motion.div
                variants={itemVariants}
                className="flex items-start gap-4">
                
                <div className="w-10 h-10 rounded-full bg-brand-blush flex items-center justify-center shrink-0">
                  <MapPinIcon className="w-5 h-5 text-brand-rose" />
                </div>
                <div>
                  <h3 className="font-serif text-xl text-brand-brown mb-1">
                    Location
                  </h3>
                  <p className="text-brand-taupe">Paris, France (Showroom)</p>
                </div>
              </motion.div>
            </div>

            <motion.div
              variants={itemVariants}
              className="mt-12 pt-12 border-t border-brand-beige">
              
              <div className="flex gap-6">
                <a
                  href="#"
                  className="text-sm font-medium text-brand-brown hover:text-brand-rose transition-colors">
                  
                  Instagram
                </a>
                <a
                  href="#"
                  className="text-sm font-medium text-brand-brown hover:text-brand-rose transition-colors">
                  
                  TikTok
                </a>
                <a
                  href="#"
                  className="text-sm font-medium text-brand-brown hover:text-brand-rose transition-colors">
                  
                  Pinterest
                </a>
              </div>
            </motion.div>

            {/* Decorative Element */}
            <motion.div
              className="absolute -bottom-20 -left-10 opacity-20 pointer-events-none hidden md:block"
              animate={{
                y: [0, -15, 0]
              }}
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: 'easeInOut'
              }}>
              
              <svg
                width="120"
                height="120"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#2C1810"
                strokeWidth="0.5">
                
                <path d="M12 22C12 22 8 16 8 12C8 8 12 2 12 2C12 2 16 8 16 12C16 16 12 22 12 22Z" />
                <path d="M12 22V12" />
                <path d="M12 16C12 16 6 14 6 10C6 6 12 4 12 4" />
              </svg>
            </motion.div>
          </motion.div>

          {/* Right Column - Form */}
          <motion.div
            className="w-full md:w-[55%]"
            initial={{
              opacity: 0,
              y: 20
            }}
            animate={{
              opacity: 1,
              y: 0
            }}
            transition={{
              duration: 0.8,
              delay: 0.2,
              ease: [0.22, 1, 0.36, 1]
            }}>
            
            <div className="bg-white border border-brand-beige rounded-2xl p-8 md:p-10 shadow-sm relative overflow-hidden min-h-[500px]">
              <AnimatePresence mode="wait">
                {!isSubmitted ?
                <motion.div
                  key="form"
                  initial={{
                    opacity: 0
                  }}
                  animate={{
                    opacity: 1
                  }}
                  exit={{
                    opacity: 0,
                    scale: 0.95
                  }}
                  transition={{
                    duration: 0.3
                  }}>
                  
                    <h2 className="font-serif text-2xl text-brand-brown mb-8">
                      Send us a message
                    </h2>
                    <form onSubmit={handleSubmit} className="space-y-5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div>
                          <label className="block text-[11px] font-semibold tracking-[0.2em] uppercase text-brand-taupe mb-2">
                            Name
                          </label>
                          <input
                          required
                          type="text"
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          className="w-full h-12 px-4 bg-transparent border border-brand-beige rounded focus:border-brand-rose focus:ring-1 focus:ring-brand-rose/20 outline-none transition-all text-brand-brown" />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold tracking-[0.2em] uppercase text-brand-taupe mb-2">
                            Email
                          </label>
                          <input
                          required
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          className="w-full h-12 px-4 bg-transparent border border-brand-beige rounded focus:border-brand-rose focus:ring-1 focus:ring-brand-rose/20 outline-none transition-all text-brand-brown" />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold tracking-[0.2em] uppercase text-brand-taupe mb-2">
                          Subject
                        </label>
                        <select
                        required
                        name="subject"
                        value={formData.subject}
                        onChange={handleChange}
                        className="w-full h-12 px-4 bg-transparent border border-brand-beige rounded focus:border-brand-rose focus:ring-1 focus:ring-brand-rose/20 outline-none transition-all text-brand-brown appearance-none">
                          <option value="">Select a topic...</option>
                          <option value="order">Order Issue</option>
                          <option value="product">Product Question</option>
                          <option value="ingredient">Ingredient Query</option>
                          <option value="collab">Collaboration</option>
                          <option value="general">General</option>
                        </select>
                      </div>

                      <div>
                        <div className="flex justify-between mb-2">
                          <label className="block text-[11px] font-semibold tracking-[0.2em] uppercase text-brand-taupe">
                            Message
                          </label>
                          <span className={`text-[11px] ${messageLength > 400 ? 'text-brand-rose' : 'text-brand-taupe'}`}>
                            {messageLength}/500
                          </span>
                        </div>
                        <textarea
                        required
                        rows={4}
                        maxLength={500}
                        name="message"
                        value={formData.message}
                        onChange={handleChange}
                        className="w-full p-4 bg-transparent border border-brand-beige rounded focus:border-brand-rose focus:ring-1 focus:ring-brand-rose/20 outline-none transition-all text-brand-brown resize-none" />
                      </div>

                      <div className="pt-2">
                        <button
                        type="submit"
                        disabled={submitting}
                        className="w-full h-12 border border-brand-brown text-brand-brown rounded font-medium hover:bg-brand-brown hover:text-brand-ivory transition-colors disabled:opacity-60">
                          {submitting ? 'Sending...' : 'Send Message'}
                        </button>
                      </div>
                    </form>
                  </motion.div> :

                <motion.div
                  key="success"
                  initial={{
                    opacity: 0,
                    scale: 0.95
                  }}
                  animate={{
                    opacity: 1,
                    scale: 1
                  }}
                  className="absolute inset-0 flex flex-col items-center justify-center p-10 text-center bg-white">
                  
                    <div className="w-20 h-20 mb-6 relative">
                      <motion.svg
                      viewBox="0 0 100 100"
                      className="w-full h-full drop-shadow-sm">
                      
                        <motion.circle
                        cx="50"
                        cy="50"
                        r="46"
                        fill="none"
                        stroke="#D8E3E5"
                        strokeWidth="2" />
                      
                        <motion.circle
                        cx="50"
                        cy="50"
                        r="46"
                        fill="none"
                        stroke="#40A798"
                        strokeWidth="4"
                        initial={{
                          pathLength: 0
                        }}
                        animate={{
                          pathLength: 1
                        }}
                        transition={{
                          duration: 0.6,
                          ease: 'easeOut'
                        }}
                        strokeLinecap="round"
                        transform="rotate(-90 50 50)" />
                      
                        <motion.path
                        d="M32 50 L45 63 L68 38"
                        fill="none"
                        stroke="#40A798"
                        strokeWidth="4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        initial={{
                          pathLength: 0
                        }}
                        animate={{
                          pathLength: 1
                        }}
                        transition={{
                          duration: 0.4,
                          delay: 0.6,
                          ease: 'easeOut'
                        }} />
                      
                      </motion.svg>
                    </div>
                    <h2 className="font-serif text-3xl text-brand-brown mb-3">
                      Message received!
                    </h2>
                    <p className="text-brand-taupe mb-8 max-w-xs">
                      Thank you for reaching out. We'll be in touch within 24
                      hours.
                    </p>
                    <button
                    onClick={() => setIsSubmitted(false)}
                    className="text-sm font-medium text-brand-rose hover:text-brand-brown transition-colors">
                    
                      Send another message
                    </button>
                  </motion.div>
                }
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </div>
    </div>);

}