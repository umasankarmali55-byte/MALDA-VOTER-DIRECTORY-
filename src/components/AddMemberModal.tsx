import React, {useEffect, useState} from 'react';
import {X} from 'lucide-react';
import type {VoterRecord} from '../data/voters';
import {makeCustomId} from '../utils/directory';

interface AddMemberModalProps {
  isOpen: boolean;
  initialWard: string;
  initialHouse: string;
  initialFamSl: string;
  editingRecord: VoterRecord | null;
  onClose: () => void;
  onSave: (record: VoterRecord, isEdit: boolean) => void;
}

export const AddMemberModal: React.FC<AddMemberModalProps> = ({
  isOpen,
  initialWard,
  initialHouse,
  initialFamSl,
  editingRecord,
  onClose,
  onSave,
}) => {
  const [ward, setWard] = useState('3');
  const [house, setHouse] = useState('');
  const [famSl, setFamSl] = useState('');
  const [sl, setSl] = useState('');
  const [name, setName] = useState('');
  const [relation, setRelation] = useState('Father');
  const [relative, setRelative] = useState('');
  const [epic, setEpic] = useState('');
  const [gender, setGender] = useState('M');
  const [age, setAge] = useState('');
  const [mobile, setMobile] = useState('');
  const [remarks, setRemarks] = useState('New Member');

  useEffect(() => {
    if (!isOpen) return;
    if (editingRecord) {
      setWard(editingRecord.ward || '3');
      setHouse(editingRecord.house || '');
      setFamSl(editingRecord.famSl || '');
      setSl(editingRecord.sl || '');
      setName(editingRecord.name || '');
      setRelation(editingRecord.relation || 'Father');
      setRelative(editingRecord.relative || '');
      setEpic(editingRecord.epic || '');
      setGender(editingRecord.gender || 'M');
      setAge(editingRecord.age || '');
      setMobile(editingRecord.mobile || '');
      setRemarks(editingRecord.remarks || 'New Member');
    } else {
      setWard(initialWard || '3');
      setHouse(initialHouse || '');
      setFamSl(initialFamSl || '');
      setSl('');
      setName('');
      setRelation('Father');
      setRelative('');
      setEpic('');
      setGender('M');
      setAge('');
      setMobile('');
      setRemarks('New Member');
    }
  }, [isOpen, editingRecord, initialWard, initialHouse, initialFamSl]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !house.trim() || !relative.trim()) return;

    const record: VoterRecord = {
      booth: editingRecord?.booth || '96',
      village: editingRecord?.village || 'Malda',
      ward: ward.trim(),
      house: house.trim(),
      famSl: famSl.trim() || house.trim(),
      sl: sl.trim(),
      name: name.trim(),
      relation,
      relative: relative.trim(),
      epic: epic.trim().toUpperCase(),
      gender,
      age: age.trim(),
      mobile: mobile.trim(),
      remarks: remarks.trim(),
      isCustom: true,
      customId: editingRecord?.customId || makeCustomId(),
      createdAt: editingRecord?.createdAt || Date.now(),
    };
    onSave(record, Boolean(editingRecord));
  };

  const inputClass =
    'min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15';
  const labelClass = 'text-xs font-semibold text-slate-600';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 backdrop-blur-xs sm:items-center sm:p-4 no-print"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="member-modal-title"
        className="flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="shrink-0 bg-gradient-to-r from-teal-600 via-emerald-600 to-sky-600 px-5 pb-3.5 pt-3 text-white sm:pt-4">
          <div className="mx-auto mb-2.5 h-1 w-10 rounded-full bg-white/40 sm:hidden" />
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2
                id="member-modal-title"
                className="text-base font-bold text-white"
              >
                {editingRecord ? 'Edit Added Member' : 'Add New Elector'}
              </h2>
              <p className="text-xs text-teal-50">
                Saved directly on this device for offline use.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto px-5 py-4">
            <div className="grid grid-cols-2 gap-3.5">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="fWard" className={labelClass}>
                  Ward No *
                </label>
                <select
                  id="fWard"
                  required
                  value={ward}
                  onChange={(e) => setWard(e.target.value)}
                  className={inputClass}
                >
                  <option value="2">Ward 2</option>
                  <option value="3">Ward 3</option>
                  <option value="4">Ward 4</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="fHouse" className={labelClass}>
                  House Number *
                </label>
                <input
                  id="fHouse"
                  type="text"
                  required
                  value={house}
                  onChange={(e) => setHouse(e.target.value)}
                  placeholder="e.g. 12"
                  className={inputClass}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="fFamSl" className={labelClass}>
                  Family Serial No
                </label>
                <input
                  id="fFamSl"
                  type="text"
                  value={famSl}
                  onChange={(e) => setFamSl(e.target.value)}
                  placeholder="Optional"
                  className={inputClass}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="fSl" className={labelClass}>
                  Voter Sl No
                </label>
                <input
                  id="fSl"
                  type="text"
                  value={sl}
                  onChange={(e) => setSl(e.target.value)}
                  placeholder="e.g. 950"
                  className={inputClass}
                />
              </div>

              <div className="col-span-2 flex flex-col gap-1.5">
                <label htmlFor="fName" className={labelClass}>
                  Elector Name *
                </label>
                <input
                  id="fName"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full name"
                  className={inputClass}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="fRelation" className={labelClass}>
                  Relation
                </label>
                <select
                  id="fRelation"
                  value={relation}
                  onChange={(e) => setRelation(e.target.value)}
                  className={inputClass}
                >
                  <option value="Father">Father</option>
                  <option value="Husband">Husband</option>
                  <option value="Mother">Mother</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="fRelative" className={labelClass}>
                  Relative Name *
                </label>
                <input
                  id="fRelative"
                  type="text"
                  required
                  value={relative}
                  onChange={(e) => setRelative(e.target.value)}
                  placeholder="Father or husband name"
                  className={inputClass}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="fEpic" className={labelClass}>
                  EPIC No
                </label>
                <input
                  id="fEpic"
                  type="text"
                  value={epic}
                  onChange={(e) => setEpic(e.target.value)}
                  placeholder="e.g. XAF1234567"
                  className={`${inputClass} font-mono uppercase`}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="fGender" className={labelClass}>
                  Gender *
                </label>
                <select
                  id="fGender"
                  required
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className={inputClass}
                >
                  <option value="M">Male (M)</option>
                  <option value="F">Female (F)</option>
                  <option value="O">Other (O)</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="fAge" className={labelClass}>
                  Age
                </label>
                <input
                  id="fAge"
                  type="number"
                  min={18}
                  max={120}
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  placeholder="e.g. 22"
                  className={`${inputClass} tabular-nums`}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="fMobile" className={labelClass}>
                  Mobile No
                </label>
                <input
                  id="fMobile"
                  type="tel"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="10-digit number"
                  className={`${inputClass} font-mono tabular-nums`}
                />
              </div>

              <div className="col-span-2 flex flex-col gap-1.5">
                <label htmlFor="fRemarks" className={labelClass}>
                  Remarks
                </label>
                <input
                  id="fRemarks"
                  type="text"
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="e.g. Form 16, New Member"
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center justify-end gap-2.5 border-t border-slate-100 bg-slate-50 px-5 py-3.5 pb-[calc(0.875rem+env(safe-area-inset-bottom))] sm:pb-3.5">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[44px] rounded-xl bg-teal-700 px-5 text-sm font-semibold text-white transition hover:bg-teal-800 active:scale-[0.98] cursor-pointer"
            >
              {editingRecord ? 'Save Changes' : 'Save Member'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
