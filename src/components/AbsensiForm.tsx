import React, { useState, useRef, useCallback, useEffect } from 'react';
import Webcam from 'react-webcam';
import { Camera, MapPin, Send, CheckCircle2, RefreshCcw } from 'lucide-react';
import confetti from 'canvas-confetti';
import { motion, AnimatePresence } from 'motion/react';

const LOCATIONS = [
  "KECAMATAN TAMALATE",
  "KELURAHAN MACCINI SOMBALA",
  "KELURAHAN TANJUNG MERDEKA",
  "KELURAHAN BAROMBONG",
  "KELURAHAN BALANG BARU",
  "KELURAHAN JONGAYA",
  "KELURAHAN BONGAYA",
  "KELURAHAN PABAENG-BAENG",
  "KELURAHAN BONTODURI",
  "KELURAHAN MANNURUKI",
  "KELURAHAN MANGASA",
  "KELURAHAN PARANG TAMBUNG"
];

export const AbsensiForm: React.FC<{ onSuccess: () => void }> = ({ onSuccess }) => {
  const [formData, setFormData] = useState({
    type: 'DATANG',
    name: '',
    nip: '',
    location: LOCATIONS[0],
  });
  const [photo, setPhoto] = useState<string | null>(null);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const webcamRef = useRef<Webcam>(null);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        (err) => console.error("Geolocation error:", err)
      );
    }
  }, []);

  const capture = useCallback(() => {
    const imageSrc = webcamRef.current?.getScreenshot();
    if (imageSrc) {
      setPhoto(imageSrc);
      setIsCameraOpen(false);
    }
  }, [webcamRef]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!photo || !coords) {
      alert("Pastikan foto dan lokasi sudah diambil!");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          coords: `${coords.lat},${coords.lng}`,
          photo
        }),
      });

      if (response.ok) {
        confetti({
          particleCount: 150,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#ef4444', '#f97316', '#eab308']
        });
        
        // Reset form
        setPhoto(null);
        setFormData({ ...formData, name: '', nip: '' });
        onSuccess();
      }
    } catch (error) {
      console.error("Submit error:", error);
      alert("Gagal mengirim absensi. Silakan coba lagi.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-3xl shadow-2xl p-6 md:p-8 border border-gray-100"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => setFormData({ ...formData, type: 'DATANG' })}
            className={`py-4 rounded-2xl font-bold transition-all ${
              formData.type === 'DATANG' 
                ? 'bg-emerald-500 text-white shadow-lg scale-105' 
                : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
            }`}
          >
            DATANG
          </button>
          <button
            type="button"
            onClick={() => setFormData({ ...formData, type: 'PULANG' })}
            className={`py-4 rounded-2xl font-bold transition-all ${
              formData.type === 'PULANG' 
                ? 'bg-red-500 text-white shadow-lg scale-105' 
                : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
            }`}
          >
            PULANG
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">NAMA LENGKAP</label>
            <input
              required
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-100 focus:border-orange-500 focus:ring-0 transition-colors bg-gray-50"
              placeholder="Masukkan nama lengkap..."
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">NIP</label>
            <input
              required
              type="text"
              value={formData.nip}
              onChange={(e) => setFormData({ ...formData, nip: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-100 focus:border-orange-500 focus:ring-0 transition-colors bg-gray-50"
              placeholder="Masukkan NIP..."
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">KECAMATAN / KELURAHAN</label>
            <select
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-100 focus:border-orange-500 focus:ring-0 transition-colors bg-gray-50 appearance-none"
            >
              {LOCATIONS.map(loc => (
                <option key={loc} value={loc}>{loc}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-4">
          <label className="block text-sm font-bold text-gray-700 mb-1">FOTO ABSENSI</label>
          <div className="relative aspect-video rounded-2xl bg-gray-100 overflow-hidden border-2 border-dashed border-gray-300 group">
            {photo ? (
              <>
                <img src={photo} alt="Captured" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => setPhoto(null)}
                  className="absolute top-4 right-4 p-2 bg-red-500 text-white rounded-full shadow-lg hover:bg-red-600 transition-colors"
                >
                  <RefreshCcw size={20} />
                </button>
              </>
            ) : isCameraOpen ? (
              <div className="relative w-full h-full">
                <Webcam
                  audio={false}
                  ref={webcamRef}
                  screenshotFormat="image/jpeg"
                  className="w-full h-full object-cover"
                  videoConstraints={{ facingMode: "user" }}
                  disablePictureInPicture={false}
                  forceScreenshotSourceSize={false}
                  imageSmoothing={true}
                  mirrored={false}
                  onUserMedia={() => {}}
                  onUserMediaError={() => {}}
                  onScreenshot={() => {}}
                  screenshotQuality={0.92}
                />
                <button
                  type="button"
                  onClick={capture}
                  className="absolute bottom-6 left-1/2 -translate-x-1/2 p-4 bg-white text-orange-600 rounded-full shadow-2xl hover:scale-110 transition-transform"
                >
                  <Camera size={32} />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setIsCameraOpen(true)}
                className="w-full h-full flex flex-col items-center justify-center text-gray-400 hover:text-orange-500 transition-colors"
              >
                <Camera size={48} className="mb-2" />
                <span className="font-bold">AMBIL FOTO</span>
              </button>
            )}
          </div>
        </div>

        <div className="p-4 bg-orange-50 rounded-2xl border border-orange-100 flex items-center gap-4">
          <div className="p-3 bg-white rounded-xl shadow-sm text-orange-500">
            <MapPin size={24} />
          </div>
          <div>
            <p className="text-xs font-bold text-orange-400 uppercase tracking-wider">Lokasi Anda</p>
            <p className="text-sm font-bold text-orange-800">
              {coords ? `${coords.lat.toFixed(6)}, ${coords.lng.toFixed(6)}` : "Mencari lokasi..."}
            </p>
          </div>
          {coords && <CheckCircle2 className="ml-auto text-emerald-500" size={24} />}
        </div>

        <button
          type="submit"
          disabled={isSubmitting || !photo || !coords}
          className="w-full py-5 bg-gradient-to-r from-orange-600 to-red-600 text-white rounded-2xl font-black text-xl shadow-xl hover:shadow-2xl hover:-translate-y-1 active:translate-y-0 transition-all disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-3"
        >
          {isSubmitting ? (
            <RefreshCcw className="animate-spin" />
          ) : (
            <>
              <Send size={24} />
              KIRIM ABSENSI
            </>
          )}
        </button>
      </form>
    </motion.div>
  );
};
