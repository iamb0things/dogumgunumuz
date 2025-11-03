import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import "./index.css";

export default function App() {
  const [showIntro, setShowIntro] = useState(true);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [zoomedPhoto, setZoomedPhoto] = useState(null);
  const [showPopup, setShowPopup] = useState(false);
  const [showSecretPopup, setShowSecretPopup] = useState(false);
  const [currentMessageIndex, setCurrentMessageIndex] = useState(0);

  const audioRef = useRef(null);

  // --- Aşk sözleri karuseli (5s)
  const loveMessages = [
    "Sen gülünce dünya duruyor.",
    "Bir tek sen, hep sen.",
    "Sana her baktığımda yeniden aşık oluyorum.",
    "Kalbim seninle tamamlanıyor.",
    "İyi ki doğdun, iyi ki hayatımdasın 💕"
  ];

  useEffect(() => {
    // intro 3.5s sonra kaybolur
    const t = setTimeout(() => setShowIntro(false), 3500);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    // audio element
    audioRef.current = document.getElementById("bg-music");
  }, []);

  // karusel interval
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentMessageIndex((prev) => (prev + 1) % loveMessages.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const toggleMusic = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    try {
      if (audio.paused) {
        await audio.play();
        setMusicPlaying(true);
      } else {
        audio.pause();
        setMusicPlaying(false);
      }
    } catch (e) {
      // autoplay may be blocked on some devices; user can tap button
      console.warn("Audio play prevented", e);
    }
  };

  const openGift = () => {
    // konfeti
    confetti({
      particleCount: 160,
      spread: 80,
      origin: { y: 0.6 },
    });
    setShowPopup(true);
  };

  // Lightbox
  const openImage = (src) => setZoomedPhoto(src);
  const closeImage = () => setZoomedPhoto(null);

  // heart canvas animation (mobile-friendly)
  useEffect(() => {
    const canvas = document.getElementById("heartCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let W = (canvas.width = window.innerWidth);
    let H = (canvas.height = window.innerHeight);
    const hearts = [];
    function spawn() {
      const size = Math.random() * 16 + 8;
      hearts.push({
        x: Math.random() * W,
        y: H + 20,
        vy: - (Math.random() * 0.6 + 0.6),
        size,
        alpha: Math.random() * 0.5 + 0.5,
        tilt: Math.random() * 0.8 - 0.4
      });
    }
    for (let i = 0; i < 18; i++) spawn();
    let raf;
    function draw() {
      ctx.clearRect(0, 0, W, H);
      for (let i = hearts.length - 1; i >= 0; i--) {
        const h = hearts[i];
        ctx.save();
        ctx.translate(h.x, h.y);
        ctx.rotate(h.tilt);
        ctx.beginPath();
        ctx.fillStyle = `rgba(255,105,180,${h.alpha})`;
        // simple heart path using arcs + triangle-ish
        ctx.moveTo(0, -h.size/3);
        ctx.bezierCurveTo(h.size/2, -h.size, h.size*1.2, -h.size/4, 0, h.size);
        ctx.bezierCurveTo(-h.size*1.2, -h.size/4, -h.size/2, -h.size, 0, -h.size/3);
        ctx.fill();
        ctx.restore();
        h.y += h.vy;
        h.x += Math.sin(h.y * 0.01) * 0.4;
        if (h.y < -40) {
          hearts.splice(i, 1);
          spawn();
        }
      }
      raf = requestAnimationFrame(draw);
    }
    draw();
    function onResize() { W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight; }
    window.addEventListener("resize", onResize);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", onResize); };
  }, []);

  return (
    <>
      {/* Intro overlay */}
      <AnimatePresence>
        {showIntro && (
          <motion.div
            className="intro"
            initial={{ opacity: 1 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, delay: 2.0 }}
          >
            <motion.div
              initial={{ scale: 0.98, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.6 }}
              className="intro-card"
            >
              <h2>Bu sayfa sadece <strong>senin için</strong> hazırlandı 💕</h2>
              <p className="mt-2">Hazırsan, anılarımıza birlikte bakalım...</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Background overlay + video */}
      <div className="background-overlay" />
      <video
        className="background-video"
        src="/images/background.mp4"
        autoPlay
        loop
        muted
        playsInline
        aria-hidden
      />

      {/* hidden audio */}
      <audio id="bg-music" src="/images/music.mp3" preload="auto" />

      {/* main content */}
      <main className="content z-20">
        <motion.h1
          className="title"
          initial={{ y: 24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.3 }}
        >
          Bugün bizim günümüz 🎂
        </motion.h1>

        <motion.p
          className="subtitle"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          Seni her şeyden çok seviyorum — bu sürpriz sayfası senin için hazırlandı ❤️
        </motion.p>

        <motion.div
          className="controls"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9 }}
        >
          <button
            id="music-btn"
            onClick={toggleMusic}
            className={`music-btn ${musicPlaying ? "playing" : ""}`}
            aria-pressed={musicPlaying}
          >
            {musicPlaying ? "Müziği Durdur" : "Müziği Aç"}
          </button>

          <button className="gift-btn" onClick={openGift}>
            Açılacak Hediye 🎁
          </button>
        </motion.div>

        <motion.div
          className="gallery"
          initial={{ y: 12, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 1.1 }}
        >
          {["/images/photo1.jpg", "/images/photo2.jpg", "/images/photo3.jpg", "/images/bizz3.jpg"].map((p, i) => (
            <motion.img
              key={p}
              src={p}
              alt={`photo-${i}`}
              className="gallery-item"
              whileHover={{ scale: 1.03 }}
              onClick={() => openImage(p)}
            />
          ))}
        </motion.div>

        {/* 💖 Gizli Kalp Butonu */}
        <button
          className="heart-secret-btn"
          onClick={() => setShowSecretPopup(true)}
          aria-label="Gizli sürpriz"
        >
          ❤️
        </button>

        {/* 💬 Aşk Sözleri Karuseli */}
        <div className="love-carousel" aria-hidden>
          <motion.p
            key={currentMessageIndex}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.6 }}
          >
            {loveMessages[currentMessageIndex]}
          </motion.p>
        </div>
      </main>

      {/* 🎁 Popup modal */}
      <AnimatePresence>
        {showPopup && (
          <motion.div
            className="modal-root"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="modal-card"
              initial={{ y: 40, scale: 0.98 }}
              animate={{ y: 0, scale: 1 }}
              exit={{ y: 40, scale: 0.98 }}
              transition={{ type: "spring", stiffness: 120 }}
            >
              <h3 className="modal-title">Sürpriz Mesaj 💖</h3>
              <p className="modal-text">
                Her anımız benim için bir hazine. <br />
                Seninle olduğum için çok şanslıyım — nice mutlu bizli yıllara, güzelim.
              </p>
              <div className="modal-actions">
                <button className="button-alt" onClick={() => setShowPopup(false)}>Kapat</button>
                <button
                  className="button-primary"
                  onClick={() => {
                    setShowPopup(false);
                    setTimeout(() => {
                      confetti({ particleCount: 250, spread: 160, origin: { y: 0.6 } });
                    }, 200);
                  }}
                >
                  Daha Fazla 🎉
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 💌 Gizli Popup — artık VIDEO değil, küçük MEKTUP */}
      <AnimatePresence>
        {showSecretPopup && (
          <motion.div
            className="modal-root"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="modal-card secret-popup"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ duration: 0.4 }}
            >
              <h3 className="modal-title">2 Kasım’da doğan en güzel kalbe sahip kadına 💞</h3>
              <div className="modal-text">
                <p>Seninle her gün, en özel doğum günü gibi hissediyorum.</p>
                <p className="mt-3">
                  Bu küçük sürpriz, kalbimden sana bir mektup — her satırı sevgiyle yazıldı:
                </p>
                <div className="letter-box" style={{marginTop: '12px'}}>
                  <p style={{whiteSpace: 'pre-line', lineHeight: 1.5}}>
{`Pusulam,

Her sabah uyandığımda seni düşündüğüm için bu hayat daha güzel.
Gülüşün, duruşun, küçük huyların — hepsi bana ait hissettiriyor.
Bu yeni yaşında sağlık, mutluluk ve hep bizli daha çok anı diliyorum.

Seni çok seviyorum.
— Batuhan 💫`}
                  </p>
                </div>
              </div>

              <div className="modal-actions" style={{marginTop: '12px'}}>
                <button className="button-alt" onClick={() => setShowSecretPopup(false)}>Kapat</button>
                <button className="button-primary" onClick={() => { setShowSecretPopup(false); confetti({ particleCount: 200, spread: 140, origin: { y: 0.6 } }); }}>
                  Kalpten 🎉
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Lightbox */}
      <AnimatePresence>
        {zoomedPhoto && (
          <motion.div
            className="lightbox-root"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeImage}
          >
            <motion.img
              src={zoomedPhoto}
              className="lightbox-img"
              initial={{ scale: 0.6 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 160 }}
              alt="zoomed"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* heart canvas */}
      <canvas id="heartCanvas" className="heart-canvas" />
    </>
  );
}
