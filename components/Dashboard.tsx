
import React from 'react';
import { Activity } from '../types';

interface DashboardProps {
  totals: {
    members: number;
    activeMembers: number;
    donations: number;
    books: number;
  };
  activities: Activity[];
  onNavigate: (tab: string) => void;
  onPrint?: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ totals, activities, onNavigate, onPrint }) => {
  const stats = [
    { label: 'মোট সদস্য', value: totals.members, icon: 'fa-users', color: 'bg-blue-50 text-blue-600', iconBg: 'bg-blue-100' },
    { label: 'মাসিক চাঁদা', value: `৳ ${totals.donations}`, icon: 'fa-hand-holding-usd', color: 'bg-emerald-50 text-emerald-600', iconBg: 'bg-emerald-100' },
    { label: 'বই ধারক', value: totals.books, icon: 'fa-book', color: 'bg-amber-50 text-amber-600', iconBg: 'bg-amber-100' },
    { label: 'সক্রিয় সদস্য', value: totals.activeMembers, icon: 'fa-user-check', color: 'bg-purple-50 text-purple-600', iconBg: 'bg-purple-100' },
  ];

  return (
    <div className="space-y-8 animate-fadeIn">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <i className="fas fa-tachometer-alt text-emerald-600"></i>
            ড্যাশবোর্ড
          </h1>
          <p className="text-slate-500">সর্বশেষ অ্যাক্টিভিটি ও সারসংক্ষেপ</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className={`p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4 ${stat.color}`}>
            <div className={`w-12 h-12 rounded-full flex items-center justify-center ${stat.iconBg}`}>
              <i className={`fas ${stat.icon} text-xl`}></i>
            </div>
            <div>
              <p className="text-sm font-medium opacity-80">{stat.label}</p>
              <h3 className="text-2xl font-bold text-slate-900">{stat.value}</h3>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
            <i className="fas fa-history text-slate-400"></i>
            সাম্প্রতিক কার্যক্রম
          </h3>
          <div className="space-y-4">
            {activities.length === 0 ? (
              <div className="text-center py-10 text-slate-400 italic">
                কোনো সাম্প্রতিক কার্যক্রম নেই
              </div>
            ) : (
              activities.slice(0, 8).map((activity) => (
                <div key={activity.id} className="flex items-start gap-4 p-3 hover:bg-slate-50 rounded-lg transition-colors">
                  <div className={`mt-1 w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                    activity.type === 'member' ? 'bg-blue-100 text-blue-600' :
                    activity.type === 'donation' ? 'bg-emerald-100 text-emerald-600' :
                    activity.type === 'system' ? 'bg-slate-100 text-slate-600' :
                    'bg-amber-100 text-amber-600'
                  }`}>
                    <i className={`fas ${
                      activity.type === 'member' ? 'fa-user' :
                      activity.type === 'donation' ? 'fa-money-bill' :
                      activity.type === 'system' ? 'fa-cog' :
                      'fa-book'
                    } text-xs`}></i>
                  </div>
                  <div className="flex-grow">
                    <p className="text-sm text-slate-700">{activity.message}</p>
                    <span className="text-xs text-slate-400">
                      {new Date(activity.timestamp).toLocaleString('bn-BD')}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
              <i className="fas fa-bolt text-amber-500"></i>
              দ্রুত কার্যক্রম
            </h3>
            <div className="grid grid-cols-1 gap-3">
              <button 
                onClick={() => onNavigate('members')}
                className="flex items-center gap-3 w-full p-4 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors shadow-sm"
              >
                <i className="fas fa-user-plus"></i>
                <span>নতুন সদস্য</span>
              </button>
              <button 
                onClick={() => onNavigate('donations')}
                className="flex items-center gap-3 w-full p-4 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors shadow-sm"
              >
                <i className="fas fa-plus-circle"></i>
                <span>চাঁদা যোগ</span>
              </button>
              <button 
                onClick={() => onNavigate('books')}
                className="flex items-center gap-3 w-full p-4 bg-amber-600 text-white rounded-xl hover:bg-amber-700 transition-colors shadow-sm"
              >
                <i className="fas fa-book-medical"></i>
                <span>বই ইস্যু</span>
              </button>
              <button 
                onClick={() => onPrint ? onPrint() : window.print()}
                className="flex items-center gap-3 w-full p-4 bg-slate-800 text-white rounded-xl hover:bg-slate-900 transition-colors shadow-sm"
              >
                <i className="fas fa-print"></i>
                <span>রিপোর্ট প্রিন্ট</span>
              </button>
            </div>
          </div>
          
          <div className="bg-emerald-900 text-white p-6 rounded-2xl shadow-lg relative overflow-hidden">
             <i className="fas fa-mosque absolute -bottom-4 -right-4 text-emerald-800 text-8xl opacity-30"></i>
             <h4 className="font-bold text-amber-400 mb-2">আজকের বাণী</h4>
             <p className="text-sm italic leading-relaxed">
               "তোমাদের মধ্যে সেই ব্যক্তিই সর্বোত্তম যে কোরআন শিখে এবং অন্যকে শেখায়।" <br/>
               — আল হাদিস
             </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
