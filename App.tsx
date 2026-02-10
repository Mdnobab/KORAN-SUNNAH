
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  Member, 
  Donation, 
  BookRecord, 
  Activity, 
  ViewType, 
  Language,
  MemberStatus,
  BookStatus
} from './types';
import { translations } from './translations';
import Dashboard from './components/Dashboard';
import MemberManagement from './components/MemberManagement';
import DonationManagement from './components/DonationManagement';
import BookManagement from './components/BookManagement';

const STORAGE_KEY = 'bqss_app_data_v2';
const CONFIG_KEY = 'bqss_config';
const DEFAULT_SHEET_ID = '1BtM3_Py8YoeV0Ef6ZvAwSwYy8RJUMu6QYwqixKfV0gg';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ViewType>('dashboard');
  const [lang, setLang] = useState<Language>('bn');
  const [members, setMembers] = useState<Member[]>([]);
  const [donations, setDonations] = useState<Donation[]>([]);
  const [books, setBooks] = useState<BookRecord[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showConfig, setShowConfig] = useState(false);
  const [sheetId, setSheetId] = useState(DEFAULT_SHEET_ID);
  const [isLoading, setIsLoading] = useState(false);

  const t = translations[lang];

  // Initialize data from local storage first
  useEffect(() => {
    const savedData = localStorage.getItem(STORAGE_KEY);
    const savedConfig = localStorage.getItem(CONFIG_KEY);
    
    if (savedData) {
      const parsed = JSON.parse(savedData);
      setMembers(parsed.members || []);
      setDonations(parsed.donations || []);
      setBooks(parsed.books || []);
      setActivities(parsed.activities || []);
    }
    
    if (savedConfig) {
      const config = JSON.parse(savedConfig);
      setSheetId(config.sheetId || DEFAULT_SHEET_ID);
      setLang(config.lang || 'bn');
    }
  }, []);

  // Sync with Google Sheets
  const syncData = useCallback(async (targetSheetId: string) => {
    setIsLoading(true);
    try {
      const baseUrl = `https://opensheet.elk.sh/${targetSheetId}`;
      
      const [membersRes, donationsRes, booksRes] = await Promise.all([
        fetch(`${baseUrl}/Members`).then(res => res.ok ? res.json() : []),
        fetch(`${baseUrl}/Donations`).then(res => res.ok ? res.json() : []),
        fetch(`${baseUrl}/Books`).then(res => res.ok ? res.json() : [])
      ]);

      if (membersRes.length > 0 && Array.isArray(membersRes)) {
        const mappedMembers: Member[] = membersRes.map((m: any, idx: number) => ({
          id: m.id || crypto.randomUUID(),
          serial: m.Serial || `MEM-${idx + 1}`,
          name: m.Name || 'Unknown',
          mobile: m.Mobile || '',
          position: m.Position || 'সদস্য',
          type: (m.Type as MemberStatus) || 'সদস্য',
          photoUrl: m.Photo || '',
          reason: m.Reason || '',
          comments: m.Comments || '',
          joinedDate: m.JoinedDate || new Date().toISOString(),
          lastUpdated: m.LastUpdated || new Date().toISOString(),
        }));
        setMembers(mappedMembers);
      }

      addActivity('system', 'গুগল শিট থেকে ডেটা সফলভাবে সিঙ্ক করা হয়েছে।');
    } catch (error) {
      console.error("Sync error:", error);
      addActivity('system', 'গুগল শিট সিঙ্ক করতে ব্যর্থ হয়েছে। অনুগ্রহ করে ইন্টারনেট বা শিট আইডি চেক করুন।');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Save changes locally
  useEffect(() => {
    const dataToSave = { members, donations, books, activities };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
  }, [members, donations, books, activities]);

  useEffect(() => {
    localStorage.setItem(CONFIG_KEY, JSON.stringify({ sheetId, lang }));
  }, [sheetId, lang]);

  const addActivity = (type: Activity['type'], message: string) => {
    const newActivity: Activity = {
      id: crypto.randomUUID(),
      type,
      message,
      timestamp: Date.now(),
    };
    setActivities(prev => [newActivity, ...prev].slice(0, 50));
  };

  const totals = useMemo(() => ({
    members: members.length,
    activeMembers: members.filter(m => m.type !== 'নিষ্ক্রিয়').length,
    donations: donations.reduce((sum, d) => sum + d.amount, 0),
    books: books.filter(b => b.status === 'ধারিত').length
  }), [members, donations, books]);

  const handlePrint = useCallback(() => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const content = `
      <!DOCTYPE html>
      <html lang="bn">
      <head>
        <meta charset="UTF-8">
        <title>রিপোর্ট - ${t.title}</title>
        <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Bengali:wght@400;700&display=swap" rel="stylesheet">
        <style>
          body { font-family: 'Noto Sans Bengali', sans-serif; padding: 40px; color: #1e293b; line-height: 1.5; }
          .header { text-align: center; border-bottom: 3px solid #065f46; padding-bottom: 20px; margin-bottom: 30px; }
          .header h1 { color: #065f46; margin: 0; font-size: 28px; }
          .header p { margin: 5px 0 0; color: #64748b; }
          .meta { display: flex; justify-content: space-between; margin-bottom: 30px; font-size: 14px; }
          .summary { display: grid; grid-template-columns: repeat(2, 1fr); gap: 15px; margin-bottom: 40px; }
          .summary-card { background: #f8fafc; border: 1px solid #e2e8f0; padding: 15px; border-radius: 8px; }
          .summary-card strong { color: #065f46; display: block; font-size: 12px; text-transform: uppercase; }
          .summary-card span { font-size: 20px; font-weight: bold; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; font-size: 14px; }
          th, td { border: 1px solid #e2e8f0; padding: 12px 10px; text-align: left; }
          th { background: #f1f5f9; color: #475569; font-weight: bold; }
          tr:nth-child(even) { background: #f8fafc; }
          .footer { margin-top: 60px; text-align: center; font-size: 12px; color: #94a3b8; border-top: 1px solid #e2e8f0; pt: 20px; }
          @media print {
            body { padding: 20px; }
            button { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>${t.title}</h1>
          <p>ইসলামী মূল্যবোধের আলোকে সমাজ সেবা</p>
        </div>
        
        <div class="meta">
          <div>রিপোর্ট টাইপ: <strong>সাধারণ ব্যবস্থাপনা রিপোর্ট</strong></div>
          <div>তারিখ: <strong>${new Date().toLocaleDateString('bn-BD')}</strong></div>
        </div>

        <div class="summary">
          <div class="summary-card">
            <strong>মোট সদস্য</strong>
            <span>${totals.members} জন</span>
          </div>
          <div class="summary-card">
            <strong>সক্রিয় সদস্য</strong>
            <span>${totals.activeMembers} জন</span>
          </div>
          <div class="summary-card">
            <strong>মোট চাঁদা সংগ্রহ</strong>
            <span>৳ ${totals.donations.toLocaleString('bn-BD')}</span>
          </div>
          <div class="summary-card">
            <strong>বর্তমানে ধারিত বই</strong>
            <span>${totals.books} টি</span>
          </div>
        </div>

        <h3>সদস্য তালিকা</h3>
        <table>
          <thead>
            <tr>
              <th>সিরিয়াল</th>
              <th>সদস্যের নাম</th>
              <th>মোবাইল নম্বর</th>
              <th>পদবি</th>
              <th>ধরণ</th>
            </tr>
          </thead>
          <tbody>
            ${members.map(m => `
              <tr>
                <td>${m.serial}</td>
                <td>${m.name}</td>
                <td>${m.mobile}</td>
                <td>${m.position}</td>
                <td>${m.type}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div class="footer">
          <p>© ${new Date().getFullYear()} ${t.title} | এই রিপোর্টটি সিস্টেম দ্বারা স্বয়ংক্রিয়ভাবে তৈরি করা হয়েছে।</p>
        </div>

        <div style="text-align:center; margin-top: 30px;">
          <button onclick="window.print()" style="padding: 10px 20px; background: #065f46; color: white; border: none; border-radius: 5px; cursor: pointer; font-weight: bold;">প্রিন্ট করুন</button>
        </div>
      </body>
      </html>
    `;

    printWindow.document.write(content);
    printWindow.document.close();
  }, [t.title, totals, members]);

  const navLinks = [
    { id: 'dashboard', label: t.dashboard, icon: 'fa-home' },
    { id: 'members', label: t.members, icon: 'fa-users' },
    { id: 'donations', label: t.donations, icon: 'fa-hand-holding-usd' },
    { id: 'books', label: t.books, icon: 'fa-book' },
  ];

  const handleTabChange = (id: string) => {
    setActiveTab(id as ViewType);
    setIsMobileMenuOpen(false);
  };

  return (
    <div className={`min-h-screen flex flex-col bg-slate-50 ${lang === 'ar' ? 'rtl' : 'ltr'}`} dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      {/* Navigation */}
      <nav className="bg-emerald-800 text-white sticky top-0 z-50 shadow-lg print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <i className="fas fa-mosque text-2xl text-amber-400"></i>
              <span className="font-bold text-lg md:text-xl bengali-font truncate">{t.title}</span>
            </div>
            
            <div className="hidden md:flex items-center space-x-2">
              {navLinks.map(link => (
                <button
                  key={link.id}
                  onClick={() => handleTabChange(link.id)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                    activeTab === link.id ? 'bg-emerald-700 text-amber-400 shadow-inner' : 'hover:bg-emerald-700 text-slate-100'
                  }`}
                >
                  <i className={`fas ${link.icon}`}></i>
                  <span>{link.label}</span>
                </button>
              ))}
              
              <div className="h-6 w-[1px] bg-emerald-700 mx-2"></div>
              
              <button 
                onClick={() => syncData(sheetId)} 
                disabled={isLoading}
                className={`p-2 hover:bg-emerald-700 rounded-full transition-colors ${isLoading ? 'animate-spin opacity-50' : ''}`} 
                title="Sync with Google Sheets"
              >
                <i className="fas fa-sync-alt"></i>
              </button>

              <button onClick={() => setShowConfig(true)} className="p-2 hover:bg-emerald-700 rounded-full transition-colors" title="Settings">
                <i className="fas fa-cog"></i>
              </button>

              <select 
                value={lang} 
                onChange={(e) => setLang(e.target.value as Language)}
                className="bg-emerald-900 border-none rounded-md text-xs p-1 ml-2 focus:ring-1 focus:ring-amber-400 outline-none"
              >
                <option value="bn">বাংলা</option>
                <option value="en">English</option>
                <option value="ar">عربي</option>
              </select>
            </div>

            <div className="md:hidden flex items-center gap-4">
              <button onClick={() => syncData(sheetId)} className={isLoading ? 'animate-spin' : ''}>
                <i className="fas fa-sync-alt"></i>
              </button>
              <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="text-white p-2">
                <i className={`fas ${isMobileMenuOpen ? 'fa-times' : 'fa-bars'} text-xl`}></i>
              </button>
            </div>
          </div>
        </div>

        {isMobileMenuOpen && (
          <div className="md:hidden bg-emerald-900 px-2 pt-2 pb-3 space-y-1 shadow-inner">
            {navLinks.map(link => (
              <button
                key={link.id}
                onClick={() => handleTabChange(link.id)}
                className={`flex items-center gap-3 w-full px-4 py-3 rounded-md text-base font-medium ${
                  activeTab === link.id ? 'bg-emerald-800 text-amber-400' : 'text-slate-200 hover:bg-emerald-800'
                }`}
              >
                <i className={`fas ${link.icon} w-6`}></i>
                <span>{link.label}</span>
              </button>
            ))}
            <div className="flex items-center justify-between px-4 py-3 border-t border-emerald-800 mt-2">
              <button onClick={() => setShowConfig(true)} className="text-sm flex items-center gap-2">
                <i className="fas fa-cog"></i> সেটিং
              </button>
              <select 
                value={lang} 
                onChange={(e) => setLang(e.target.value as Language)}
                className="bg-emerald-800 border-none rounded text-xs p-1"
              >
                <option value="bn">বাংলা</option>
                <option value="en">English</option>
                <option value="ar">عربي</option>
              </select>
            </div>
          </div>
        )}
      </nav>

      {/* Main Content */}
      <main className="flex-grow max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        {isLoading && (
          <div className="fixed inset-0 bg-white/50 backdrop-blur-[1px] z-40 flex items-center justify-center">
            <div className="bg-white p-6 rounded-2xl shadow-xl border border-slate-100 flex flex-col items-center gap-4">
              <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
              <p className="font-bold text-slate-700 bengali-font">ডেটা আপডেট হচ্ছে...</p>
            </div>
          </div>
        )}

        {activeTab === 'dashboard' && (
          <Dashboard 
            totals={totals} 
            activities={activities} 
            onNavigate={handleTabChange}
            onPrint={handlePrint}
          />
        )}
        {activeTab === 'members' && (
          <MemberManagement 
            members={members} 
            setMembers={setMembers} 
            addActivity={addActivity}
          />
        )}
        {activeTab === 'donations' && (
          <DonationManagement 
            members={members}
            donations={donations} 
            setDonations={setDonations} 
            addActivity={addActivity}
          />
        )}
        {activeTab === 'books' && (
          <BookManagement 
            members={members}
            books={books} 
            setBooks={setBooks} 
            addActivity={addActivity}
          />
        )}
      </main>

      {/* Settings Modal */}
      {showConfig && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h3 className="text-xl font-bold flex items-center gap-2 text-slate-800">
                <i className="fas fa-cog text-emerald-500"></i>
                সেটিং ও কনফিগারেশন
              </h3>
              <button onClick={() => setShowConfig(false)} className="text-slate-400 hover:text-slate-600">
                <i className="fas fa-times text-xl"></i>
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Google Spreadsheet ID</label>
                <input 
                  type="text" 
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                  value={sheetId}
                  placeholder="ID string from URL..."
                  onChange={(e) => setSheetId(e.target.value)}
                />
                <p className="text-[10px] text-slate-400 mt-2 italic">
                  URL এর /d/ এবং /edit এর মাঝখানের অংশটি দিন।
                </p>
              </div>

              <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-100">
                <h4 className="text-xs font-bold text-emerald-800 mb-2 uppercase">সিঙ্ক করার নিয়ম:</h4>
                <ul className="text-[11px] text-emerald-700 space-y-1 list-disc pl-4">
                  <li>শীটটি অবশ্যই "Anyone with the link can view" হতে হবে।</li>
                  <li>শীটের নামগুলো হতে হবে: <b>Members</b>, <b>Donations</b>, <b>Books</b>.</li>
                  <li>Members শিটে অবশ্যই <b>Serial, Name, Mobile, Position</b> কলাম থাকতে হবে।</li>
                </ul>
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <button 
                onClick={() => { syncData(sheetId); setShowConfig(false); }}
                className="flex-grow py-3 bg-emerald-600 text-white rounded-xl font-bold shadow-lg hover:bg-emerald-700 transition-colors"
              >
                সংরক্ষণ ও সিঙ্ক করুন
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-300 py-10 print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center border-b border-slate-800 pb-8">
            <div>
              <h4 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
                <i className="fas fa-mosque text-emerald-500"></i>
                {t.title}
              </h4>
              <p className="text-slate-400">ইসলামী মূল্যবোধের আলোকে সমাজ সেবা ও সুশাসন প্রতিষ্ঠায় অঙ্গীকারবদ্ধ।</p>
            </div>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div className="bg-slate-800 p-3 rounded">
                <div className="text-emerald-400 font-bold">{totals.members}</div>
                <div className="text-xs uppercase">{t.totalMembers.split(' ')[1] || t.totalMembers}</div>
              </div>
              <div className="bg-slate-800 p-3 rounded">
                <div className="text-amber-400 font-bold">{totals.books}</div>
                <div className="text-xs uppercase">{t.bookHolders.split(' ')[1] || t.bookHolders}</div>
              </div>
              <div className="bg-slate-800 p-3 rounded">
                <div className="text-blue-400 font-bold">৳{totals.donations}</div>
                <div className="text-xs uppercase">চাঁদা</div>
              </div>
            </div>
          </div>
          <div className="pt-8 text-center text-sm">
            <p>© {new Date().getFullYear()} বাংলাদেশ কোরআন সুন্নাহ সমাজ কল্যাণ সংগঠন | সর্বস্বত্ব সংরক্ষিত</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
