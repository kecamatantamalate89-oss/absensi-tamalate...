import React, { useState } from 'react';
import { Header, Footer } from './components/Layout';
import { AbsensiForm } from './components/AbsensiForm';
import { RekapanData } from './components/RekapanData';
import { ClipboardList, UserCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'absensi' | 'rekapan'>('absensi');

  return (
    <div className="min-h-screen bg-[#f8f9fa] font-sans text-gray-900">
      <Header />
      
      <main className="max-w-4xl mx-auto px-4 pb-12">
        {/* Navigation Tabs */}
        <div className="flex p-1.5 bg-gray-200/50 backdrop-blur-sm rounded-2xl mb-8 sticky top-4 z-50 shadow-sm">
          <button
            onClick={() => setActiveTab('absensi')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-black transition-all ${
              activeTab === 'absensi' 
                ? 'bg-white text-orange-600 shadow-md' 
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <UserCheck size={20} />
            ABSENSI
          </button>
          <button
            onClick={() => setActiveTab('rekapan')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-black transition-all ${
              activeTab === 'rekapan' 
                ? 'bg-white text-orange-600 shadow-md' 
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <ClipboardList size={20} />
            REKAPAN
          </button>
        </div>

        <AnimatePresence mode="wait">
          {activeTab === 'absensi' ? (
            <motion.div
              key="absensi"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2 }}
            >
              <AbsensiForm onSuccess={() => setActiveTab('rekapan')} />
            </motion.div>
          ) : (
            <motion.div
              key="rekapan"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2 }}
            >
              <RekapanData />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <Footer />
    </div>
  );
}
