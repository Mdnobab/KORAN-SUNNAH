
import React, { useState } from 'react';
import { Member, Donation } from '../types';

interface DonationManagementProps {
  members: Member[];
  donations: Donation[];
  setDonations: React.Dispatch<React.SetStateAction<Donation[]>>;
  addActivity: (type: 'member' | 'donation' | 'book', message: string) => void;
}

const DonationManagement: React.FC<DonationManagementProps> = ({ members, donations, setDonations, addActivity }) => {
  const [formData, setFormData] = useState({
    memberId: '',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    comment: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.memberId || !formData.amount) return;

    const selectedMember = members.find(m => m.id === formData.memberId);
    if (!selectedMember) return;

    const newDonation: Donation = {
      id: crypto.randomUUID(),
      memberId: formData.memberId,
      memberName: selectedMember.name,
      amount: parseFloat(formData.amount),
      date: formData.date,
      comment: formData.comment,
      // Fix: Convert number timestamp to string as required by the Donation interface
      timestamp: String(Date.now())
    };

    setDonations(prev => [newDonation, ...prev]);
    addActivity('donation', `${selectedMember.name} ৳${newDonation.amount} চাঁদা প্রদান করেছেন।`);
    setFormData({
      memberId: '',
      amount: '',
      date: new Date().toISOString().split('T')[0],
      comment: ''
    });
  };

  const deleteDonation = (id: string) => {
    if (window.confirm('আপনি কি এই চাঁদার রেকর্ডটি মুছে ফেলতে চান?')) {
      const donation = donations.find(d => d.id === id);
      setDonations(prev => prev.filter(d => d.id !== id));
      addActivity('donation', `${donation?.memberName} এর ৳${donation?.amount} চাঁদার রেকর্ড মুছে ফেলা হয়েছে।`);
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <i className="fas fa-hand-holding-usd text-emerald-600"></i>
            চাঁদা ব্যবস্থাপনা
          </h1>
          <p className="text-slate-500">মাসিক চাঁদা সংগ্রহ ও ব্যবস্থাপনা</p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <h3 className="text-lg font-bold mb-6 flex items-center gap-2 text-slate-800">
           <i className="fas fa-plus-circle text-emerald-500"></i>
           নতুন চাঁদা যোগ করুন
        </h3>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-1">
              <label className="text-sm font-bold text-slate-700">সদস্য নির্বাচন *</label>
              <select 
                required
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                value={formData.memberId}
                onChange={(e) => setFormData({...formData, memberId: e.target.value})}
              >
                <option value="">সদস্য নির্বাচন করুন</option>
                {members.filter(m => m.type !== 'নিষ্ক্রিয়').map(member => (
                  <option key={member.id} value={member.id}>{member.name} ({member.mobile})</option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-sm font-bold text-slate-700">পরিমাণ (৳) *</label>
              <input 
                required
                type="number" 
                placeholder="0.00"
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                value={formData.amount}
                onChange={(e) => setFormData({...formData, amount: e.target.value})}
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-bold text-slate-700">তারিখ *</label>
              <input 
                required
                type="date" 
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                value={formData.date}
                onChange={(e) => setFormData({...formData, date: e.target.value})}
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-bold text-slate-700">মন্তব্য</label>
              <input 
                type="text" 
                placeholder="বিশেষ কিছু লিখুন..."
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                value={formData.comment}
                onChange={(e) => setFormData({...formData, comment: e.target.value})}
              />
            </div>
          </div>
          <div className="flex justify-end">
            <button 
              type="submit" 
              className="px-10 py-3 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-all shadow-lg font-bold flex items-center gap-2"
            >
              <i className="fas fa-save"></i>
              চাঁদা সংরক্ষণ করুন
            </button>
          </div>
        </form>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-50">
           <h3 className="font-bold text-slate-800 flex items-center gap-2">
             <i className="fas fa-list text-slate-400"></i>
             চাঁদা প্রদানের ইতিহাস
           </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">তারিখ</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">সদস্য</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">পরিমাণ</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">মন্তব্য</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase text-right">কর্ম</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {donations.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-400 italic">
                    কোনো ট্রানজেকশন নেই
                  </td>
                </tr>
              ) : (
                donations.map((d) => (
                  <tr key={d.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {new Date(d.date).toLocaleDateString('bn-BD')}
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-900">{d.memberName}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-bold text-emerald-600">৳{d.amount}</div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-500">
                      {d.comment || '-'}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => deleteDonation(d.id)}
                        className="text-slate-300 hover:text-red-500 p-2"
                      >
                        <i className="fas fa-trash-alt"></i>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DonationManagement;
