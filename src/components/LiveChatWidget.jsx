import React, { useState, useRef, useEffect } from 'react';
import { 
  MessageSquare, 
  X, 
  Send, 
  Mountain, 
  Sparkles, 
  Calendar, 
  ArrowRight, 
  Phone, 
  Mail, 
  CheckCircle2, 
  Minimize2,
  HelpCircle,
  ShieldCheck
} from 'lucide-react';
import { useSite } from '../context/SiteContext';

export default function LiveChatWidget({ setActivePage }) {
  const { showToast } = useSite();
  const [isOpen, setIsOpen] = useState(false);
  const [inputText, setInputText] = useState('');
  const [messages, setMessages] = useState([
    {
      id: 'msg_welcome',
      sender: 'assistant',
      text: 'Namaste! Welcome to Anaya Craft IT Solutions. I am your Kathmandu Digital Assistant. How can our engineering and solutions team assist you today?',
      time: 'Just now'
    }
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const [showLeadForm, setShowLeadForm] = useState(false);
  const [leadName, setLeadName] = useState('');
  const [leadEmail, setLeadEmail] = useState('');
  const [leadPhone, setLeadPhone] = useState('');
  const [submittingLead, setSubmittingLead] = useState(false);

  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const quickPrompts = [
    { label: 'School ERP (CDC 2078)', query: 'Tell me about Hamro Vidhyalaya School ERP and CDC 2078 grading.' },
    { label: 'Dairy ERP & Milk Rates', query: 'How does Dairy ERP 2.0 calculate FAT/SNF rates and farmer payments?' },
    { label: 'Iron Store & IRD CBMS', query: 'How does Nepal Iron Store ERP manage TMT rebar and IRD tax invoices?' },
    { label: 'Apex Dental ERP', query: 'Tell me about Apex Dental ERP, 3D Odontogram, and WhatsApp recalls.' },
    { label: 'Active Grants & Vouchers', query: 'What promotional vouchers and subsidies are currently active?' }
  ];

  const handleSend = (textToSend) => {
    const query = (textToSend || inputText).trim();
    if (!query) return;

    const userMsg = {
      id: 'usr_' + Date.now(),
      sender: 'user',
      text: query,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    if (!textToSend) setInputText('');
    setIsTyping(true);

    setTimeout(() => {
      const lower = query.toLowerCase();
      let replyText = '';
      let ctaAction = null;

      if (lower.includes('school') || lower.includes('vidhyalaya') || lower.includes('cdc') || lower.includes('iemis') || lower.includes('palika')) {
        replyText = 'हाम्रो विद्यालय (Hamro Vidhyalaya) is Nepal’s premier multi-tenant school ERP! It strictly conforms to the CDC Letter Grading Directive 2078 (with separate 35% Theory & 40% Practical pass marks), exports 1-click CEHRD IEMIS CSVs with UTF-8 BOM, prints dual-copy fee receipts in NPR (अक्षरेपी), and provides mobile offline attendance sync for teachers in remote classrooms.\n\nActive Grant: Use code "PALIKA50" to claim a 50% first-year academic subsidy!';
        ctaAction = { label: 'Claim PALIKA50 & Book Demo', page: 'demo-booking' };
      } else if (lower.includes('dairy') || lower.includes('milk') || lower.includes('fat') || lower.includes('snf') || lower.includes('cooperative') || lower.includes('दूध')) {
        replyText = 'Dairy ERP 2.0 automates milk collection, FAT/SNF testing, and farmer payouts across cooperatives in Nepal. Features: morning/evening shifts, automated formula Rate = (FatRate × FAT) + (SnfRate × SNF), instant thermal collection slips, 4-KPI farmer accounts, and value-added production (Paneer, Ghee, Curd).\n\nActive Grant: Use code "DAIRYNEPAL" for a free 80mm thermal slip printer + 3 months license!';
        ctaAction = { label: 'Claim DAIRYNEPAL Grant', page: 'demo-booking' };
      } else if (lower.includes('iron') || lower.includes('steel') || lower.includes('hardware') || lower.includes('rebar') || lower.includes('tmt') || lower.includes('cbms') || lower.includes('ird')) {
        replyText = 'Nepal Iron Store ERP is engineered specifically for construction material traders in Nepal! Includes built-in d²/162 TMT rebar calculations, cut-length remnants tracking, landed cost allocation (freight + labour), Inland Revenue Department (IRD) Schedule 5 Tax Invoices, Schedule 9/10 VAT registers, and real-time CBMS electronic billing.\n\nActive Grant: Use code "IRD2081" for 100% free IRD CBMS API integration!';
        ctaAction = { label: 'Claim IRD2081 Incentive', page: 'demo-booking' };
      } else if (lower.includes('dental') || lower.includes('teeth') || lower.includes('tooth') || lower.includes('odontogram') || lower.includes('clinic') || lower.includes('daat')) {
        replyText = 'Apex Dental ERP & Interactive Practice Management System is Nepal’s most advanced dental clinic platform! It features a 3D Anatomical Human Odontogram (32 adult & 20 pediatric teeth with 5-surface lesion & crown mapping), 1-click WhatsApp automated appointment reminders and hygiene recalls, AI SOAP clinical progress notes, multi-chair operatory scheduling, and itemized billing in NPR with thermal receipt printing.\n\nActive Grant: Use code "DENTALCARE" for complimentary WhatsApp Cloud API setup + 3 months cloud subscription!';
        ctaAction = { label: 'Claim DENTALCARE & Book Demo', page: 'demo-booking' };
      } else if (lower.includes('grant') || lower.includes('promo') || lower.includes('voucher') || lower.includes('discount') || lower.includes('subsidy')) {
        replyText = 'Current Nepal Promotional Programs:\n1. PALIKA50: 50% Subsidy on Hamro Vidhyalaya School ERP\n2. DAIRYNEPAL: Free 80mm Thermal Printer + 3 Months Dairy ERP\n3. IRD2081: 100% Free IRD CBMS Electronic Invoicing Integration\n4. DENTALCARE: Free WhatsApp Setup + 3 Months Free Apex Dental ERP\n5. NRB2083: Up to रू 5,00,000 Bank Cyber Architecture Grant\n6. HIMALAYA30: 100% Free 30-Day Evaluation on all software';
        ctaAction = { label: 'Explore Active Promotions', page: 'promotions' };
      } else if (lower.includes('nrb') || lower.includes('directive') || lower.includes('bank') || lower.includes('cyber') || lower.includes('shield')) {
        replyText = 'HimalayaShield and GorkhaPulse SOC are engineered specifically for Nepal Rastra Bank (NRB) IT & Cyber Risk Guidelines 2080. We provide bank-grade micro-segmentation for SWIFT, ConnectIPS, eSewa/Khalti gateway pods, immutable audit logging, and sub-15 minute SOC containment based locally in Kathmandu.';
        ctaAction = { label: 'Explore HimalayaShield Specs', page: 'products' };
      } else if (lower.includes('price') || lower.includes('cost') || lower.includes('tier') || lower.includes('npr') || lower.includes('रू')) {
        replyText = 'Our software solutions are priced transparently in Nepalese Rupees (रू):\n• Hamro Vidhyalaya School ERP: from Rs. 4,500/month\n• Dairy ERP 2.0: from Rs. 3,500/month\n• Nepal Iron Store ERP: from Rs. 3,800/month\n• Apex Dental ERP: from Rs. 4,200/month\n• HimalayaShield Zero-Trust: from Rs. 2,400/user/month\n• GorkhaPulse 24/7 SOC: from Rs. 1,80,000/month\nPromotional subsidies apply to all first-time deployments!';
        ctaAction = { label: 'View Product Suite', page: 'products' };
      } else if (lower.includes('office') || lower.includes('location') || lower.includes('address') || lower.includes('where') || lower.includes('kupondole')) {
        replyText = 'Our headquarters is located at Level 4, Anaya Craft IT Tower, Kupondole & Jhamsikhel Road, Lalitpur, Kathmandu Valley, Nepal.\nPhone: +977 1 526-9800 / +977 9801446252.\nYou are welcome to visit our Executive Briefing Center!';
        ctaAction = { label: 'Get Office Directions', page: 'contact' };
      } else {
        replyText = `Thank you for asking about "${query}". Our Kathmandu Solutions Architects can provide a customized demonstration of our School ERP, Dairy ERP, Iron Store ERP, Dental ERP, or Cyber Security suites. Would you like to schedule a demonstration or request an immediate callback?`;
        ctaAction = { label: 'Book Live Demo', page: 'demo-booking' };
      }

      const botMsg = {
        id: 'bot_' + Date.now(),
        sender: 'assistant',
        text: replyText,
        cta: ctaAction,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, botMsg]);
      setIsTyping(false);
    }, 600);
  };

  const handleLeadSubmit = async (e) => {
    e.preventDefault();
    if (!leadEmail || !leadEmail.includes('@')) {
      showToast('Please enter a valid work email', 'error');
      return;
    }

    setSubmittingLead(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: leadName || 'Live Chat Visitor',
          email: leadEmail,
          phone: leadPhone || null,
          company: 'Enterprise Prospect',
          department: 'General Inquiries',
          subject: 'Priority Callback Requested via Live Chat Desk',
          message: `Visitor initiated live chat request. Phone: ${leadPhone || 'Not provided'}`,
          consent: 1,
          source: 'Live Chat Widget (Kathmandu)'
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to submit request');

      showToast('Callback request logged! Our Kathmandu team will contact you shortly.', 'success');
      setShowLeadForm(false);
      setMessages(prev => [
        ...prev,
        {
          id: 'lead_ack_' + Date.now(),
          sender: 'assistant',
          text: `Thank you, ${leadName || 'Sir/Madam'}! Your callback request has been logged in our Sales CRM for ${leadEmail}. A Senior Solutions Architect will reach out today.`,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
      setLeadName('');
      setLeadEmail('');
      setLeadPhone('');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmittingLead(false);
    }
  };

  return (
    <>
      {/* Floating Trigger Button */}
      {!isOpen && (
        <div className="fixed bottom-6 right-6 z-40 animate-fade-in">
          <button
            onClick={() => setIsOpen(true)}
            className="group relative flex items-center gap-3 px-4 py-3 bg-gradient-to-r from-crimson-600 via-brand-600 to-cyan-500 hover:from-crimson-500 hover:to-brand-500 text-white rounded-full shadow-2xl hover:shadow-glow transition-all duration-300 cursor-pointer border border-white/20"
            aria-label="Open Live Chat Desk"
          >
            <div className="relative">
              <Mountain className="w-5 h-5 text-white" />
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-400 rounded-full border-2 border-slate-900 animate-pulse"></span>
            </div>
            <div className="text-left hidden sm:block">
              <span className="text-xs font-bold block leading-none">Kathmandu Desk</span>
              <span className="text-[10px] text-white/80 block font-medium">Online &bull; Live Assistance</span>
            </div>
          </button>
        </div>
      )}

      {/* Chat Pane */}
      {isOpen && (
        <div className="fixed bottom-6 right-4 sm:right-6 w-[94vw] sm:w-[410px] h-[560px] max-h-[85vh] z-50 rounded-3xl overflow-hidden glass-panel border border-slate-700/80 shadow-2xl flex flex-col bg-slate-950/95 animate-fade-in">
          {/* Header */}
          <div className="p-4 bg-gradient-to-r from-crimson-900/80 via-slate-900 to-brand-950/80 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-white p-1 flex items-center justify-center shadow-sm overflow-hidden">
                <img src="/anaya-craft-icon.png" alt="Anaya Craft" className="w-full h-full object-contain" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-xs font-bold text-white">Anaya Craft Support Desk</h4>
                  <span className="flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[9px] font-bold">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span> Online
                  </span>
                </div>
                <p className="text-[10px] text-slate-400">Kupondole, Lalitpur &bull; Engineering & Compliance</p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg transition cursor-pointer"
                title="Close Support Desk"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Quick Info Bar */}
          <div className="px-4 py-2 bg-slate-900/60 border-b border-slate-800/80 flex items-center justify-between text-[11px] text-slate-300">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-brand-400" />
              NRB Directive 2080 Certified
            </span>
            <button
              onClick={() => setShowLeadForm(!showLeadForm)}
              className="text-brand-300 hover:text-white font-semibold underline cursor-pointer text-[10px]"
            >
              {showLeadForm ? 'Back to Chat' : 'Request Callback'}
            </button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3.5 text-xs">
            {showLeadForm ? (
              /* Rapid Callback Lead Form */
              <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-3 animate-fade-in">
                <div className="text-center space-y-1 mb-2">
                  <Phone className="w-6 h-6 text-brand-400 mx-auto" />
                  <h5 className="font-bold text-white text-sm">Request Engineering Callback</h5>
                  <p className="text-[11px] text-slate-400">Our Kathmandu solutions team will reach out within 2 business hours.</p>
                </div>

                <form onSubmit={handleLeadSubmit} className="space-y-2.5">
                  <div>
                    <label className="block text-[11px] text-slate-300 font-semibold mb-1">Your Full Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Ramesh KC"
                      value={leadName}
                      onChange={(e) => setLeadName(e.target.value)}
                      className="glass-input w-full px-3 py-1.5 rounded-lg text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-300 font-semibold mb-1">Work Email *</label>
                    <input
                      type="email"
                      required
                      placeholder="name@company.com.np"
                      value={leadEmail}
                      onChange={(e) => setLeadEmail(e.target.value)}
                      className="glass-input w-full px-3 py-1.5 rounded-lg text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-300 font-semibold mb-1">Phone Number (Nepal / International)</label>
                    <input
                      type="tel"
                      placeholder="+977 9801..."
                      value={leadPhone}
                      onChange={(e) => setLeadPhone(e.target.value)}
                      className="glass-input w-full px-3 py-1.5 rounded-lg text-xs"
                    />
                  </div>

                  <div className="pt-2 flex gap-2">
                    <button
                      type="submit"
                      disabled={submittingLead}
                      className="flex-1 py-2 bg-gradient-to-r from-crimson-600 to-brand-600 hover:from-crimson-500 hover:to-brand-500 text-white rounded-lg font-bold text-xs shadow-sm transition cursor-pointer"
                    >
                      {submittingLead ? 'Submitting...' : 'Request Callback'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowLeadForm(false)}
                      className="px-3 py-2 bg-slate-800 text-slate-300 rounded-lg text-xs cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              /* Chat Stream */
              <>
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'} space-y-1`}
                  >
                    <div
                      className={`max-w-[85%] p-3 rounded-2xl leading-relaxed ${
                        m.sender === 'user'
                          ? 'bg-gradient-to-r from-crimson-600 to-brand-600 text-white rounded-br-none shadow-sm'
                          : 'bg-slate-900 border border-slate-800 text-slate-200 rounded-bl-none'
                      }`}
                    >
                      <p className="whitespace-pre-line">{m.text}</p>

                      {/* Embedded Action Button if present */}
                      {m.cta && (
                        <div className="pt-2 mt-2 border-t border-slate-800">
                          <button
                            onClick={() => {
                              setIsOpen(false);
                              setActivePage(m.cta.page);
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-500 text-white font-bold text-[11px] shadow-sm transition cursor-pointer"
                          >
                            <span>{m.cta.label}</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-500 px-1">{m.time}</span>
                  </div>
                ))}

                {isTyping && (
                  <div className="flex items-center gap-1 text-[11px] text-slate-400 p-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-bounce"></span>
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-bounce [animation-delay:0.2s]"></span>
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-bounce [animation-delay:0.4s]"></span>
                    <span className="ml-1 text-[10px]">Solutions Architect is replying...</span>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </>
            )}
          </div>

          {/* Quick Suggestion Chips */}
          {!showLeadForm && (
            <div className="px-3 py-2 border-t border-slate-800/80 bg-slate-950/80 flex flex-wrap gap-1.5">
              {quickPrompts.map((p, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(p.query)}
                  className="px-2.5 py-1 rounded-full bg-slate-900 hover:bg-slate-850 border border-slate-800 text-[10px] text-slate-300 hover:text-white transition cursor-pointer"
                >
                  {p.label}
                </button>
              ))}
            </div>
          )}

          {/* Input Form */}
          {!showLeadForm && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="p-3 border-t border-slate-800 bg-slate-900/95 flex items-center gap-2"
            >
              <input
                type="text"
                placeholder="Ask about School ERP, Dairy milk rates, Iron Store, Dental..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                className="glass-input flex-1 px-3 py-2 rounded-xl text-xs bg-slate-950"
              />
              <button
                type="submit"
                disabled={!inputText.trim()}
                className="p-2 bg-gradient-to-r from-crimson-600 to-brand-600 hover:from-crimson-500 hover:to-brand-500 disabled:opacity-40 text-white rounded-xl transition cursor-pointer"
                title="Send Message"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>
      )}
    </>
  );
}
