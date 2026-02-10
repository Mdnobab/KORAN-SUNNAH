
import React, { useState } from 'react';
import { Member, BookRecord } from '../types';

interface BookManagementProps {
  members: Member[];
  books: BookRecord[];
  setBooks: React.Dispatch<React.SetStateAction<BookRecord[]>>;
  addActivity: (type: 'member' | 'donation' | 'book', message: string) => void;
}

const BookManagement: React.FC<BookManagementProps> = ({ members, books, setBooks, addActivity }) => {
  const [formData, setFormData] = useState({
    memberId: '',
    bookTitle: '',
    issueDate: new Date().toISOString().split('T')[0],
    notes: ''
  });

  const handleIssue = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.memberId || !formData.bookTitle) {
        alert('সদস্য এবং বইয়ের নাম আবশ্যিক!');
        return;
    }

    const member = members.find(m => m.id === formData.memberId);
    if (!member) return;

    // Fix: Add the missing 'timestamp' property as required by BookRecord interface
    const newRecord: BookRecord = {
      id: crypto.randomUUID(),
      memberId: formData.memberId,
      memberName: member.name,
      bookTitle: formData.bookTitle,
      issueDate: formData.issueDate,
      status: 'ধারিত',
      notes: formData.notes,
      timestamp: String(Date.now())
    };

    setBooks(prev => [newRecord, ...prev]);
    addActivity('book', `${member.name} কে "${formData.bookTitle}" বইটি ইস্যু করা হয়েছে।`);
    setFormData({
      memberId: '',
      bookTitle: '',
      issueDate: new Date().toISOString().split('T')[0],
      notes: ''
    });
  };

  const handleReturn = (id: string) => {
    const record = books.find(b => b.id === id);
    if (!record) return;

    setBooks(prev => prev.map(b => 
      b.id === id 
        ? { ...b, status: 'ফেরত', returnDate: new Date().toISOString().split('T')[0] } 
        : b
    ));
    addActivity('book', `${record.memberName} থেকে "${record.bookTitle}" বইটি ফেরত নেওয়া হয়েছে।`);
  };

  const deleteRecord = (id: string) => {
    if (window.confirm('আপনি কি এই রেকর্ডটি মুছে ফেলতে চান?')) {
      const record = books.find(b => b.id === id);
      setBooks(prev => prev.filter(b => b.id !== id));
      addActivity('book', `বই ইস্যু রেকর্ড (${record?.bookTitle}) মুছে ফেলা হয়েছে।`);
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <i className="fas fa-book text-emerald-600"></i>
            বই ব্যবস্থাপনা
          </h1>
          <p className="text-slate-500">পাঠ্য বই গ্রহণ ও জমাদান ব্যবস্থাপনা</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Issue Form */}
        <div className="lg:col-span-1">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 sticky top-24">
            <h3 className="text-lg font-bold mb-6 flex items-center gap-2 text-slate-800">
               <i className="fas fa-book-medical text-amber-500"></i>
               নতুন বই ইস্যু
            </h3>
            <form onSubmit={handleIssue} className="space-y-4">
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
                    <option key={member.id} value={member.id}>{member.name}</option>
                  ))}
                </select>
              </div>
              
              <div className="space-y-1">
                <label className="text-sm font-bold text-slate-700">বইয়ের নাম *</label>
                <input 
                  required
                  type="text" 
                  placeholder="বইয়ের শিরোনাম লিখুন"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                  value={formData.bookTitle}
                  onChange={(e) => setFormData({...formData, bookTitle: e.target.value})}
                />
              </div>

              <div className="space-y-1">
                <label className="text-sm font-bold text-slate-700">গ্রহণের তারিখ *</label>
                <input 
                  required
                  type="date" 
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                  value={formData.issueDate}
                  onChange={(e) => setFormData({...formData, issueDate: e.target.value})}
                />
              </div>

              <div className="space-y-1">
                <label className="text-sm font-bold text-slate-700">মন্তব্য</label>
                <textarea 
                  rows={3}
                  placeholder="অতিরিক্ত তথ্য..."
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
                  value={formData.notes}
                  onChange={(e) => setFormData({...formData, notes: e.target.value})}
                />
              </div>

              <button 
                type="submit" 
                className="w-full py-3 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-all shadow-lg font-bold flex items-center justify-center gap-2"
              >
                <i className="fas fa-paper-plane"></i>
                ইস্যু করুন
              </button>
            </form>
          </div>
        </div>

        {/* Book List */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="p-6 border-b border-slate-50 flex justify-between items-center">
               <h3 className="font-bold text-slate-800 flex items-center gap-2">
                 <i className="fas fa-list text-slate-400"></i>
                 বই ধারক তালিকা
               </h3>
               <span className="text-xs bg-amber-50 text-amber-600 px-2 py-1 rounded-full font-bold">
                 মোট ধারিত: {books.filter(b => b.status === 'ধারিত').length}
               </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b border-slate-100">
                  <tr>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">বই ও ধারক</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">তারিখ</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">স্ট্যাটাস</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase text-right">কর্ম</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {books.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-6 py-12 text-center text-slate-400 italic">
                        কোনো বইয়ের রেকর্ড নেই
                      </td>
                    </tr>
                  ) : (
                    books.map((record) => (
                      <tr key={record.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="font-bold text-slate-900">{record.bookTitle}</div>
                          <div className="text-xs text-emerald-600">{record.memberName}</div>
                        </td>
                        <td className="px-6 py-4 text-sm">
                          <div className="text-slate-600">গ্রহণ: {new Date(record.issueDate).toLocaleDateString('bn-BD')}</div>
                          {record.returnDate && (
                            <div className="text-emerald-500 text-xs font-medium">ফেরত: {new Date(record.returnDate).toLocaleDateString('bn-BD')}</div>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            record.status === 'ধারিত' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'
                          }`}>
                            {record.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex justify-end gap-1">
                            {record.status === 'ধারিত' && (
                              <button 
                                onClick={() => handleReturn(record.id)}
                                title="ফেরত নিন"
                                className="text-emerald-500 hover:bg-emerald-50 p-2 rounded-lg transition-colors"
                              >
                                <i className="fas fa-undo-alt"></i>
                              </button>
                            )}
                            <button 
                              onClick={() => deleteRecord(record.id)}
                              title="মুছে ফেলুন"
                              className="text-slate-300 hover:text-red-500 p-2 rounded-lg transition-colors"
                            >
                              <i className="fas fa-trash-alt"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookManagement;
