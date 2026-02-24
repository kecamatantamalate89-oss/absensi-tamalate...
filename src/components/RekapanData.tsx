import React, { useEffect, useState } from 'react';
import { MapPin, Calendar, User, Clock, ExternalLink } from 'lucide-react';
import { motion } from 'motion/react';

interface AttendanceRecord {
  id: number;
  type: string;
  name: string;
  nip: string;
  location: string;
  coords: string;
  photo: string;
  timestamp: string;
}

export const RekapanData: React.FC = () => {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchRecords = async () => {
    try {
      const response = await fetch('/api/attendance');
      const data = await response.json();
      setRecords(data);
    } catch (error) {
      console.error("Fetch error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-orange-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-black text-gray-800">REKAPAN DATA</h2>
        <span className="px-4 py-1 bg-orange-100 text-orange-600 rounded-full text-sm font-bold">
          {records.length} Total Absensi
        </span>
      </div>

      <div className="grid gap-6">
        {records.map((record, index) => (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
            key={record.id}
            className="bg-white rounded-3xl shadow-lg overflow-hidden border border-gray-100 flex flex-col md:flex-row"
          >
            <div className="w-full md:w-48 h-48 relative">
              <img src={record.photo} alt="Photo" className="w-full h-full object-cover" />
              <div className={`absolute top-4 left-4 px-3 py-1 rounded-full text-xs font-black text-white shadow-lg ${
                record.type === 'DATANG' ? 'bg-emerald-500' : 'bg-red-500'
              }`}>
                {record.type}
              </div>
            </div>
            
            <div className="flex-1 p-6 space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h3 className="text-xl font-black text-gray-900 uppercase">{record.name}</h3>
                  <p className="text-sm font-bold text-gray-500">NIP: {record.nip}</p>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-2 text-gray-400 justify-end">
                    <Calendar size={14} />
                    <span className="text-xs font-bold">
                      {new Date(record.timestamp).toLocaleDateString('id-ID', { timeZone: 'Asia/Makassar' })}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-2xl">
                  <div className="p-2 bg-white rounded-xl shadow-sm text-orange-500">
                    <MapPin size={18} />
                  </div>
                  <span className="text-sm font-bold text-gray-700">{record.location}</span>
                </div>
                
                <a
                  href={`https://www.google.com/maps?q=${record.coords}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-3 bg-blue-50 rounded-2xl text-blue-600 hover:bg-blue-100 transition-colors"
                >
                  <div className="p-2 bg-white rounded-xl shadow-sm">
                    <ExternalLink size={18} />
                  </div>
                  <span className="text-sm font-bold">Buka di Google Maps</span>
                </a>
              </div>
            </div>
          </motion.div>
        ))}

        {records.length === 0 && (
          <div className="text-center py-20 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200">
            <User size={48} className="mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500 font-bold">Belum ada data absensi hari ini.</p>
          </div>
        )}
      </div>
    </div>
  );
};
