
import React, { useState } from 'react';
import { Member, MemberStatus } from '../types';

interface MemberManagementProps {
  members: Member[];
  setMembers: React.Dispatch<React.SetStateAction<Member[]>>;
  addActivity: (type: 'member' | 'donation' | 'book', message: string) => void;
}

const MemberManagement: React.FC<MemberManagementProps> = ({ members, setMembers, addActivity }) => {
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('');
  
  const [formData, setFormData] = useState<Partial<Member>>({
    name: '',
    mobile: '',
    position: '',
    type: 'সদস্য',
    photoUrl: '',
    comments: ''
  });

  const filteredMembers = members.filter(m => {
    const matchesSearch = 
      m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.mobile.includes(searchTerm) ||
      m.position.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterType === '' || m.type === filterType;
    return matchesSearch && matchesFilter;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Fix: Remove 'createdAt' and add missing 'serial', 'joinedDate', 'lastUpdated'
    const newMember: Member = {
      id: crypto.randomUUID(),
      serial: `MEM-${members.length + 1}`,
      name: formData.name!,
      mobile: formData.mobile!,
      position: formData.position!,
      type: formData.type as MemberStatus,
      photoUrl: formData.photoUrl,
      comments: formData.comments,
      joinedDate: new Date().toISOString(),
      lastUpdated: new Date().toISOString(),
    };
    
    setMembers(prev => [newMember, ...prev]);
    addActivity('member', `নতুন সদস্য ${newMember.name} কে যুক্ত করা হয়েছে।`);
    setShowModal(false);
    setFormData({
      name: '',
      mobile: '',
      position: '',
      type: 'সদস্য',
      photoUrl: '',
      comments: ''
    });
  };

  const deleteMember = (id: string) => {
    if (window.confirm('আপনি কি নিশ্চিত যে আপনি এই সদস্যকে মুছে ফেলতে চান?')) {
      const member = members.find(m => m.id === id);
      setMembers(prev => prev.filter(m => m.id !== id));
      addActivity('member', `সদস্য ${member?.name} কে অপসারণ করা হয়েছে।`);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <i className="fas fa-users text-emerald-600"></i>
            সদস্য ব্যবস্থাপনা
          </h1>
          <p className="text-slate-500">সদস্য যোগ, সম্পাদনা এবং ব্যবস্থাপনা</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl font-medium transition-all shadow-md flex items-center gap-2 self-start"
        >
          <i className="fas fa-user-plus"></i>
          নতুন সদস্য
        </button>
      </div>

      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex flex-col md:flex-row gap-4">
        <div className="flex-grow relative">
          <i className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"></i>
          <input 
            type="text" 
            placeholder="নাম, মোবাইল বা পদবি দিয়ে খুঁজুন..."
            className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-4">
          <select 
            className="px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none min-w-[150px]"
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
          >
            <option value="">সব ধরণ</option>
            <option value="সদস্য">সদস্য</option>
            <option value="কর্মী">কর্মী</option>
            <option value="সহযোগী সদস্য">সহযোগী সদস্য</option>
            <option value="নিষ্ক্রিয়">নিষ্ক্রিয়</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto bg-white rounded-2xl shadow-sm border border-slate-100">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">সদস্য</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">যোগাযোগ</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">পদবি ও ধরন</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">স্ট্যাটাস</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase text-right">কর্ম</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredMembers.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-slate-400 italic">
                  কোনো সদস্য পাওয়া যায়নি
                </td>
              </tr>
            ) : (
              filteredMembers.map((member) => (
                <tr key={member.id} className="hover:bg-slate-50 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-emerald-600 font-bold overflow-hidden">
                        {member.photoUrl ? (
                          <img src={member.photoUrl} alt="" className="w-full h-full object-cover" />
                        ) : (
                          member.name.charAt(0)
                        )}
                      </div>
                      <div>
                        <div className="font-bold text-slate-900">{member.name}</div>
                        <div className="text-xs text-slate-500">আইডি: {member.id.slice(0, 8)}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600">
                    <div className="flex flex-col">
                      <span className="flex items-center gap-1"><i className="fas fa-phone text-[10px] text-slate-400"></i> {member.mobile}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <div className="font-medium text-slate-700">{member.position}</div>
                    <div className="text-xs text-slate-400">{member.type}</div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                      member.type === 'সদস্য' ? 'bg-blue-100 text-blue-600' :
                      member.type === 'কর্মী' ? 'bg-emerald-100 text-emerald-600' :
                      member.type === 'নিষ্ক্রিয়' ? 'bg-red-100 text-red-600' :
                      'bg-slate-100 text-slate-600'
                    }`}>
                      {member.type}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      onClick={() => deleteMember(member.id)}
                      className="text-slate-300 hover:text-red-500 p-2 transition-colors"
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

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-emerald-50">
              <h3 className="text-xl font-bold text-emerald-900 flex items-center gap-2">
                <i className="fas fa-user-edit"></i>
                সদস্য তথ্য যোগ করুন
              </h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                <i className="fas fa-times text-xl"></i>
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                    <i className="fas fa-user text-xs text-emerald-500"></i> পূর্ণ নাম *
                  </label>
                  <input 
                    required
                    type="text" 
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                    <i className="fas fa-phone text-xs text-emerald-500"></i> মোবাইল নম্বর *
                  </label>
                  <input 
                    required
                    type="tel" 
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                    value={formData.mobile}
                    onChange={(e) => setFormData({...formData, mobile: e.target.value})}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                    <i className="fas fa-briefcase text-xs text-emerald-500"></i> বর্তমান পদবি *
                  </label>
                  <input 
                    required
                    type="text" 
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                    value={formData.position}
                    onChange={(e) => setFormData({...formData, position: e.target.value})}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                    <i className="fas fa-user-tag text-xs text-emerald-500"></i> সদস্য ধরন *
                  </label>
                  <select 
                    required
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                    value={formData.type}
                    onChange={(e) => setFormData({...formData, type: e.target.value as MemberStatus})}
                  >
                    <option value="সদস্য">সদস্য</option>
                    <option value="কর্মী">কর্মী</option>
                    <option value="সহযোগী সদস্য">সহযোগী সদস্য</option>
                    <option value="নিষ্ক্রিয়">নিষ্ক্রিয়</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                  <i className="fas fa-link text-xs text-emerald-500"></i> প্রোফাইল ছবির লিংক (ঐচ্ছিক)
                </label>
                <input 
                  type="url" 
                  placeholder="https://..."
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                  value={formData.photoUrl}
                  onChange={(e) => setFormData({...formData, photoUrl: e.target.value})}
                />
              </div>

              <div className="space-y-1">
                <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                  <i className="fas fa-comments text-xs text-emerald-500"></i> মন্তব্য
                </label>
                <textarea 
                  rows={3}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none resize-none"
                  value={formData.comments}
                  onChange={(e) => setFormData({...formData, comments: e.target.value})}
                />
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-slate-100">
                <button 
                  type="button" 
                  onClick={() => setShowModal(false)}
                  className="px-6 py-2.5 text-slate-600 hover:bg-slate-100 rounded-xl transition-colors font-medium"
                >
                  বাতিল
                </button>
                <button 
                  type="submit" 
                  className="px-8 py-2.5 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors shadow-lg font-bold"
                >
                  সংরক্ষণ করুন
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MemberManagement;
