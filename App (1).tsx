
import React, { useState, useEffect, useRef } from 'react';
import { Layout } from './components/Layout';
import { Hero } from './components/Hero';
import { Pricing } from './components/Pricing';
import { Portfolio } from './components/Portfolio';
import { AIConsultant } from './components/AIConsultant';
import { OrderModal, SuccessModal } from './components/Modals';
import { AdminView } from './components/AdminView';
import { Snowfall } from './components/Snowfall';
import { TESTIMONIALS, FAQS, PACKAGES } from './constants';
import { PackageType, Order } from './types';

const Section: React.FC<{ children: React.ReactNode; id?: string; className?: string; useBrackets?: boolean }> = ({ children, id, className = "", useBrackets = false }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        } else {
          setIsVisible(false);
        }
      },
      { threshold: 0.1 }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <div 
      id={id} 
      ref={ref} 
      className={`reveal relative ${isVisible ? 'active' : ''} ${className} ${useBrackets ? 'section-bracket' : ''}`}
    >
      {children}
    </div>
  );
};

const PageTransition: React.FC<{ active: boolean }> = ({ active }) => (
  <div className={`page-wipe ${active ? 'animating' : ''}`}>
    <div className="wipe-border"></div>
    <div className="absolute inset-0 flex items-center justify-center opacity-10">
      <span className="text-[#00f3ff] font-brand text-4xl tracking-[1em] animate-pulse">NEXORA_SYNC</span>
    </div>
  </div>
);

const InquiryHUD: React.FC<{ progress: number }> = ({ progress }) => (
  <div className="absolute top-0 right-0 p-6 flex flex-col items-end pointer-events-none opacity-60">
    <div className="text-[8px] font-black text-[#00f3ff] uppercase tracking-[0.4em] mb-2">UPLINK_STRENGTH</div>
    <div className="flex gap-1">
      {[...Array(10)].map((_, i) => (
        <div 
          key={i} 
          className={`h-4 w-2 transition-all duration-500 ${i < progress ? 'bg-[#00f3ff] shadow-[0_0_8px_#00f3ff]' : 'bg-[#1a1a1e] border border-white/5'}`}
        ></div>
      ))}
    </div>
    <div className="text-[8px] font-black text-[#505050] uppercase tracking-[0.2em] mt-2 italic">SECURE_CHANNEL_v9.2</div>
  </div>
);

const App: React.FC = () => {
  const [activeSection, setActiveSection] = useState('home');
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState<PackageType | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  
  // Contact form state for the HUD progress
  const [contactData, setContactData] = useState({ name: '', email: '', message: '' });
  const filledCount = Object.values(contactData).filter(v => v.length > 0).length;
  const progressValue = Math.min(filledCount * 3.33, 10);

  const handleSectionChange = (section: string) => {
    if (section === activeSection) return;
    setIsTransitioning(true);
    setTimeout(() => { setActiveSection(section); }, 400);
    setTimeout(() => { setIsTransitioning(false); }, 800);
  };

  useEffect(() => {
    if (activeSection !== 'home') {
      const el = document.getElementById(activeSection);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [activeSection]);

  const handleOrderSubmit = (formData: any) => {
    const pkg = PACKAGES.find(p => p.id === selectedPackage);
    const newOrder: Order = {
      id: Math.random().toString(36).substr(2, 9),
      customerName: formData.name,
      customerEmail: formData.email,
      packageId: selectedPackage!,
      status: 'PAID',
      date: new Date().toLocaleDateString(),
      total: pkg?.price || '$0.00'
    };
    setOrders([newOrder, ...orders]);
    setSelectedPackage(null);
    setShowSuccess(true);
  };

  return (
    <Layout activeSection={activeSection} setActiveSection={handleSectionChange} onAdminClick={() => setIsAdminOpen(true)}>
      <Snowfall />
      <PageTransition active={isTransitioning} />
      
      <Section id="home">
        <Hero onOrderClick={() => handleSectionChange('services')} onCustomClick={() => handleSectionChange('contact')} />
      </Section>

      <Section className="py-32 bg-transparent relative">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 text-center">
            {[
              { title: 'Neural Layouts', desc: 'Interfaces that think like the user', icon: '📱' },
              { title: 'Ghost Mode SEO', desc: 'Untraceable, high-ranking optimization', icon: '🚀' },
              { title: 'Instant Sync', desc: 'Near-zero latency deployment', icon: '⚡' },
              { title: 'Cyber Support', desc: 'Direct neural link for issues', icon: '🛠️' }
            ].map((benefit, i) => (
              <div key={i} className="p-10 border border-white/20 bg-[#0a0a0c]/60 backdrop-blur-md hover:border-[#00f3ff]/60 transition-all group relative z-10 shadow-2xl">
                <div className="absolute top-0 right-0 w-8 h-8 border-t border-r border-white/10 opacity-50"></div>
                <div className="text-4xl mb-8 filter grayscale group-hover:grayscale-0 transition-all">{benefit.icon}</div>
                <h3 className="font-black text-white uppercase text-xs tracking-[0.2em] mb-4 font-heading italic">{benefit.title}</h3>
                <p className="text-[#707070] text-[10px] font-black uppercase tracking-widest leading-relaxed">{benefit.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </Section>

      <Section id="services" useBrackets={true}>
        <Pricing onSelect={(pkg) => setSelectedPackage(pkg)} />
      </Section>

      <Section>
        <AIConsultant onSelectRecommendation={(pkg) => setSelectedPackage(pkg)} />
      </Section>

      <Section id="portfolio" useBrackets={true}>
        <Portfolio />
      </Section>

      {/* Testimonials */}
      <Section className="py-32 relative overflow-hidden">
        <div className="container mx-auto px-6 relative z-10">
          <div className="text-center mb-24">
            <h2 className="text-5xl font-black mb-6 tracking-tight text-white font-heading uppercase italic">Feedback // <span className="text-[#00f3ff]">NODES</span></h2>
            <p className="text-[#707070] font-bold uppercase text-xs tracking-[0.2em]">Verified signals from the network.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {TESTIMONIALS.map((t) => (
              <div key={t.id} className="bg-[#0a0a0c]/70 backdrop-blur-lg p-12 border border-white/10 border-r-4 border-r-[#ff00ff] relative group shadow-2xl">
                <div className="flex gap-1 mb-8 text-[#ff00ff]">
                  {[...Array(5)].map((_, i) => (
                    <svg key={i} className="w-4 h-4 fill-current shadow-[0_0_8px_rgba(255,0,255,0.5)]" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                  ))}
                </div>
                <p className="text-lg italic leading-relaxed mb-12 text-[#d0d0d0] font-bold">"{t.content}"</p>
                <div className="flex items-center gap-6">
                  <div className="relative">
                    <img src={t.avatar} className="w-16 h-16 object-cover filter grayscale border-2 border-white/10 group-hover:border-[#00f3ff] transition-all" style={{ clipPath: 'polygon(10% 0, 100% 0, 100% 70%, 90% 100%, 0 100%, 0 30%)' }} alt={t.name} />
                  </div>
                  <div>
                    <div className="font-black text-white uppercase text-sm group-hover:text-[#00f3ff] transition-colors">{t.name}</div>
                    <div className="text-[10px] text-[#505050] font-black uppercase tracking-widest">{t.role} // {t.company}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* FAQ */}
      <Section className="py-32 bg-transparent">
        <div className="container mx-auto px-6 max-w-4xl">
          <div className="text-center mb-24">
            <h2 className="text-5xl font-black mb-6 tracking-tight text-white font-heading uppercase italic">Terminal // <span className="text-[#00f3ff]">FAQ</span></h2>
            <p className="text-[#707070] font-bold uppercase text-xs tracking-[0.2em]">Common inquiries decrypted for clarity.</p>
          </div>
          <div className="space-y-6">
            {FAQS.map((faq, i) => (
              <details key={i} className="group border border-white/20 bg-[#0a0a0c]/80 backdrop-blur-xl transition-all open:border-[#00f3ff]/60 shadow-xl">
                <summary className="flex items-center justify-between p-10 cursor-pointer list-none">
                  <span className="font-black text-lg uppercase tracking-wider text-white group-open:text-[#00f3ff] transition-colors font-heading italic">{faq.q}</span>
                  <span className="transition-transform group-open:rotate-45 text-[#505050]">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path></svg>
                  </span>
                </summary>
                <div className="px-10 pb-10 text-[#a0a0a0] text-sm font-bold uppercase leading-relaxed tracking-widest">
                  &gt; {faq.a}
                </div>
              </details>
            ))}
          </div>
        </div>
      </Section>

      {/* AMAZING INQUIRY PAGE / CONTACT SECTION */}
      <Section id="contact" className="py-32 relative overflow-hidden">
        <div className="container mx-auto px-6">
          <div className="flex flex-col lg:flex-row gap-20">
            {/* Strategic Info Pane */}
            <div className="lg:w-1/3">
              <div className="mb-12">
                <div className="text-[#00f3ff] text-[10px] font-black uppercase tracking-[0.5em] mb-4 font-brand">Mission_Control // Uplink</div>
                <h2 className="text-6xl font-black text-white font-heading uppercase italic leading-none mb-8">
                  INITIATE <br /><span className="text-[#ff00ff]">CONTACT</span>
                </h2>
                <p className="text-[#707070] text-sm font-bold uppercase tracking-widest leading-relaxed max-w-sm">
                  The perimeter is secure. Our architecture core is awaiting your mission briefing to start deployment.
                </p>
              </div>

              <div className="space-y-6">
                {[
                  { label: "PRIORITY_UPLINK", val: "uplink@nexoratech.io", color: "#00f3ff" },
                  { label: "VOICE_PROTOCOL", val: "+8801791427471", color: "#ff00ff" },
                  { label: "GEO_LOCATION", val: "DHAKA_HUB // BANGLADESH_NODE", color: "#00f3ff" }
                ].map((item, idx) => (
                  <div key={idx} className="p-6 bg-[#0a0a0c]/90 backdrop-blur-xl border border-white/20 hover:border-white/40 transition-all group shadow-xl">
                    <div className="text-[8px] font-black text-[#505050] uppercase tracking-[0.3em] mb-2 group-hover:text-white transition-colors">{item.label}</div>
                    <div className="text-sm font-black text-white uppercase tracking-wider italic" style={{ color: item.color }}>{item.val}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Strategic Form Pane */}
            <div className="lg:w-2/3 relative">
              <div className="bg-[#0a0a0c]/90 backdrop-blur-2xl border border-white/30 p-10 md:p-20 relative overflow-hidden group shadow-[0_30px_90px_rgba(0,0,0,0.6)]">
                <InquiryHUD progress={progressValue} />
                
                <div className="absolute top-0 left-0 w-2 h-full bg-[#00f3ff] opacity-20"></div>
                <div className="absolute top-0 right-0 w-2 h-full bg-[#ff00ff] opacity-10"></div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-12">
                  <div className="relative">
                    <label className="block text-[9px] font-black text-[#505050] uppercase tracking-[0.4em] mb-4">GIVEN_NAME</label>
                    <input 
                      type="text" 
                      placeholder="ENTER_IDENTITY"
                      onChange={(e) => setContactData({...contactData, name: e.target.value})}
                      className="w-full bg-transparent border-b border-white/20 py-4 text-white font-black uppercase tracking-widest text-xs outline-none focus:border-[#00f3ff] transition-all" 
                    />
                    <div className="input-scan-line"></div>
                  </div>
                  <div className="relative">
                    <label className="block text-[9px] font-black text-[#505050] uppercase tracking-[0.4em] mb-4">UPLINK_PROTOCOL (EMAIL)</label>
                    <input 
                      type="email" 
                      placeholder="ADDR@DOMAIN.COM"
                      onChange={(e) => setContactData({...contactData, email: e.target.value})}
                      className="w-full bg-transparent border-b border-white/20 py-4 text-white font-black uppercase tracking-widest text-xs outline-none focus:border-[#00f3ff] transition-all" 
                    />
                    <div className="input-scan-line"></div>
                  </div>
                </div>

                <div className="relative mb-12">
                  <label className="block text-[9px] font-black text-[#505050] uppercase tracking-[0.4em] mb-4">MISSION_OBJECTIVES (MESSAGE)</label>
                  <textarea 
                    placeholder="DESCRIBE_THE_VISION..." 
                    rows={4} 
                    onChange={(e) => setContactData({...contactData, message: e.target.value})}
                    className="w-full bg-transparent border-b border-white/20 py-4 text-white font-black uppercase tracking-widest text-xs outline-none focus:border-[#00f3ff] transition-all resize-none"
                  ></textarea>
                  <div className="input-scan-line"></div>
                </div>

                <div className="flex flex-col md:flex-row items-center gap-10">
                  <button 
                    className="w-full md:w-auto bg-[#00f3ff] text-black px-16 py-6 font-black text-sm uppercase tracking-[0.4em] hover:bg-white transition-all shadow-[0_0_40px_rgba(0,243,255,0.4)] active:scale-95 pulse-cyan-hover" 
                    style={{ clipPath: 'polygon(10% 0, 100% 0, 100% 70%, 90% 100%, 0 100%, 0 30%)' }}
                  >
                    TRANSMIT_SIGNAL
                  </button>
                  <div className="flex-1 text-[8px] font-black text-[#606060] uppercase tracking-[0.5em] leading-relaxed hidden md:block">
                    [ END_TO_END_ENCRYPTION_ACTIVE ] <br />
                    [ SYNC_STATUS: READY ] <br />
                    [ NODE_SQUARE_VISIBILITY: ENHANCED ]
                  </div>
                </div>

                {/* Micro Terminal Output */}
                <div className="mt-12 p-4 bg-black/60 border border-white/10 rounded text-[8px] font-mono text-[#00f3ff] uppercase tracking-widest">
                  <div className="animate-pulse">&gt; Terminal active... listening for input events.</div>
                  {filledCount > 0 && <div>&gt; Data packets detected in buffer... strength {filledCount * 33}%</div>}
                </div>
              </div>
            </div>
          </div>
        </div>
      </Section>

      {/* Modals */}
      <OrderModal selectedPackage={selectedPackage} onClose={() => setSelectedPackage(null)} onSubmit={handleOrderSubmit} />
      {showSuccess && <SuccessModal onClose={() => setShowSuccess(false)} />}
      {isAdminOpen && <AdminView orders={orders} onClose={() => setIsAdminOpen(false)} />}
    </Layout>
  );
};

export default App;
