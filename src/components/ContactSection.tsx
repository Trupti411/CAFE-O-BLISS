import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  MapPin,
  Phone,
  Clock,
  Navigation,
  Calendar,
  Users,
  CheckCircle2,
  Sparkles,
  AlertCircle,
  MessageSquare,
} from 'lucide-react';
import { BRAND_INFO } from '../data/cafeData';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { useCafeData } from '../context/CafeDataContext';
import { ReservationRecord, SlotAvailability } from '../types/cafe';

const OCCASIONS = [
  'Coffee Catch-up',
  'Work / Study Corner',
  'Birthday / Celebration',
  'Evening Date',
];

function getTodayISTDateString() {
  const now = new Date();
  const ist = new Date(now.getTime() + 5.5 * 60 * 60 * 1000);
  return ist.toISOString().slice(0, 10);
}

function getDefaultReservationDateAndSlot(slots: string[]) {
  const now = new Date();
  const ist = new Date(now.getTime() + 5.5 * 60 * 60 * 1000);
  const todayStr = ist.toISOString().slice(0, 10);
  const currentHHMM = ist.toISOString().slice(11, 16);
  const futureTodaySlot = slots.find((s) => s > currentHHMM);
  if (futureTodaySlot) {
    return { date: todayStr, slot: futureTodaySlot };
  }
  const tomorrow = new Date(ist.getTime() + 86400000);
  return {
    date: tomorrow.toISOString().slice(0, 10),
    slot: slots[3] ?? slots[0] ?? '18:30',
  };
}

export const ContactSection: React.FC = () => {
  const { user, profile } = useAuth();
  const { settings } = useCafeData();

  const [panelTab, setPanelTab] = useState<'reserve' | 'enquiry'>('reserve');

  // Reservation states
  const defaultRes = getDefaultReservationDateAndSlot(settings.reservation_slots);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [guests, setGuests] = useState(2);
  const [date, setDate] = useState(defaultRes.date);
  const [timeSlot, setTimeSlot] = useState(defaultRes.slot);
  const [occasion, setOccasion] = useState('Coffee Catch-up');
  const [notes, setNotes] = useState('');
  const [slots, setSlots] = useState<SlotAvailability[]>([]);
  const [resError, setResError] = useState<string | null>(null);
  const [resSubmitting, setResSubmitting] = useState(false);
  const [confirmedReservation, setConfirmedReservation] =
    useState<ReservationRecord | null>(null);

  // Enquiry states
  const [enqName, setEnqName] = useState('');
  const [enqPhone, setEnqPhone] = useState('');
  const [enqEmail, setEnqEmail] = useState('');
  const [enqSubject, setEnqSubject] = useState('');
  const [enqMessage, setEnqMessage] = useState('');
  const [enqSent, setEnqSent] = useState(false);
  const [enqError, setEnqError] = useState<string | null>(null);

  useEffect(() => {
    if (profile) {
      setName((prev) => prev || profile.full_name || '');
      setPhone((prev) => prev || profile.phone || '');
      setEnqName((prev) => prev || profile.full_name || '');
      setEnqPhone((prev) => prev || profile.phone || '');
      setEnqEmail((prev) => prev || profile.email || '');
    }
  }, [profile]);

  const loadSlotAvailability = useCallback(async (selectedDate: string) => {
    const { data, error } = await supabase.rpc('get_slot_availability', {
      p_date: selectedDate,
    });
    if (!error && Array.isArray(data)) {
      setSlots(data as SlotAvailability[]);
    }
  }, []);

  useEffect(() => {
    loadSlotAvailability(date);
  }, [date, loadSlotAvailability]);

  const handleBookTable = async (e: React.FormEvent) => {
    e.preventDefault();
    setResError(null);
    if (!user) {
      setResError('Please sign in to submit a table reservation.');
      return;
    }
    setResSubmitting(true);
    try {
      const normalizedTime = timeSlot.length === 5 ? `${timeSlot}:00` : timeSlot;
      const { data, error } = await supabase.rpc('create_reservation', {
        p_customer_name: name.trim(),
        p_phone: phone.trim(),
        p_reservation_date: date,
        p_reservation_time: normalizedTime,
        p_number_of_guests: guests,
        p_occasion: occasion,
        p_special_requests: notes.trim(),
      });

      if (error || !data) {
        setResError(error?.message ?? 'Could not submit reservation.');
        return;
      }

      setConfirmedReservation(data as ReservationRecord);
      loadSlotAvailability(date);
    } finally {
      setResSubmitting(false);
    }
  };

  const handleSubmitEnquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    setEnqError(null);
    const { error } = await supabase.from('customer_enquiries').insert({
      customer_id: user?.id ?? null,
      customer_name: enqName.trim(),
      phone: enqPhone.trim(),
      email: enqEmail.trim(),
      subject: enqSubject.trim() || 'Café Enquiry',
      message: enqMessage.trim(),
      status: 'Open',
    });
    if (error) {
      setEnqError(error.message);
      return;
    }
    setEnqSent(true);
    setEnqSubject('');
    setEnqMessage('');
  };

  return (
    <section id="contact" className="py-24 sm:py-32 bg-[#FFF7EB]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65 }}
          className="text-center max-w-2xl mx-auto mb-14"
        >
          <span className="font-accent italic text-xl text-[#B77945] block mb-2">
            Find Your Happy Place
          </span>
          <h2 className="font-display text-3xl sm:text-5xl font-bold text-[#302019]">
            Visit CAFE O’BLISS
          </h2>
          <p className="mt-3 text-[#5C3A2E] text-sm sm:text-base">
            Drop by our New Nandanvan café for a warm brew, check live table
            capacity, or reserve a cozy corner ahead of your visit.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left Column: Location Details + Map */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7 }}
            className="lg:col-span-6 flex flex-col gap-6"
          >
            <div className="bg-white rounded-[2rem] border border-[#EADCC8] p-7 sm:p-8 shadow-[0_14px_40px_rgba(48,32,25,0.05)] space-y-6">
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-2xl bg-[#FFF7EB] border border-[#EADCC8] flex items-center justify-center text-[#B77945] shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold text-[#302019]">
                    Our Address
                  </h3>
                  <p className="mt-1 text-sm text-[#5C3A2E] leading-relaxed">
                    {BRAND_INFO.address}
                  </p>
                  <a
                    href={BRAND_INFO.mapUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#B77945] hover:text-[#302019] transition-colors"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    <span>Get Directions on Google Maps</span>
                  </a>
                </div>
              </div>

              <div className="h-px bg-[#EADCC8]/70" />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-2xl bg-[#FFF7EB] border border-[#EADCC8] flex items-center justify-center text-[#B77945] shrink-0">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-display text-base font-bold text-[#302019]">
                      Call Us
                    </h3>
                    <a
                      href={BRAND_INFO.phoneHref}
                      className="mt-1 block text-sm font-semibold text-[#5C3A2E] hover:text-[#B77945] transition-colors"
                    >
                      {BRAND_INFO.phone}
                    </a>
                    <p className="text-xs text-[#78866B] mt-0.5">
                      For takeaways & table holds
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-2xl bg-[#FFF7EB] border border-[#EADCC8] flex items-center justify-center text-[#B77945] shrink-0">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-display text-base font-bold text-[#302019]">
                      Opening Hours
                    </h3>
                    <div className="mt-1 space-y-1 text-xs text-[#5C3A2E]">
                      <p>
                        <span className="font-medium">Daily:</span>{' '}
                        {settings.opening_time.slice(0, 5)} –{' '}
                        {settings.closing_time.slice(0, 5)}
                      </p>
                      <p className="text-[#78866B]">
                        Seating Capacity: {settings.table_capacity} guests
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Interactive Map Frame */}
            <div className="relative flex-1 min-h-[280px] rounded-[2rem] overflow-hidden border border-[#EADCC8] bg-[#EADCC8]/55 shadow-[0_14px_40px_rgba(48,32,25,0.05)]">
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-[radial-gradient(#B77945_1px,transparent_1px)] [background-size:20px_20px] opacity-25"
              />
              <iframe
                title="CAFE O’BLISS Location Map — New Nandanvan, Nagpur"
                src="https://maps.google.com/maps?q=Anand%20Palace%202%20New%20Nandanvan%20Nagpur%20440024&t=&z=15&ie=UTF8&iwloc=&output=embed"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="relative z-10 w-full h-full min-h-[280px] border-0 grayscale-[20%] contrast-[1.02]"
              />
              <div className="absolute z-20 bottom-4 left-4 right-4 sm:right-auto bg-[#FFF7EB]/95 backdrop-blur-md border border-[#EADCC8] rounded-2xl px-4 py-3 shadow-lg flex items-center justify-between gap-4">
                <div>
                  <p className="font-display text-sm font-bold text-[#302019]">
                    Anand Palace 2 · Ground Floor
                  </p>
                  <p className="text-xs text-[#5C3A2E]">
                    Opposite HDFC Bank, New Nandanvan
                  </p>
                </div>
                <a
                  href={BRAND_INFO.mapUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="shrink-0 px-3.5 py-2 rounded-full bg-[#302019] text-[#FFF7EB] text-xs font-medium hover:bg-[#5C3A2E] transition-colors"
                >
                  Navigate
                </a>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Reserve Table or Send Enquiry */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7 }}
            className="lg:col-span-6 bg-white rounded-[2rem] border border-[#EADCC8] p-7 sm:p-9 shadow-[0_18px_50px_rgba(48,32,25,0.06)] flex flex-col justify-center"
          >
            {/* Switch Tabs */}
            <div className="grid grid-cols-2 gap-2 p-1 rounded-full bg-[#FFF7EB] border border-[#EADCC8] mb-6">
              <button
                type="button"
                onClick={() => setPanelTab('reserve')}
                className={`py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  panelTab === 'reserve'
                    ? 'bg-[#302019] text-[#FFF7EB]'
                    : 'text-[#5C3A2E]'
                }`}
              >
                Reserve a Table
              </button>
              <button
                type="button"
                onClick={() => setPanelTab('enquiry')}
                className={`py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  panelTab === 'enquiry'
                    ? 'bg-[#302019] text-[#FFF7EB]'
                    : 'text-[#5C3A2E]'
                }`}
              >
                Send an Enquiry
              </button>
            </div>

            {panelTab === 'enquiry' ? (
              enqSent ? (
                <div className="text-center py-8 px-4">
                  <CheckCircle2 className="w-12 h-12 text-[#78866B] mx-auto mb-3" />
                  <h3 className="font-display text-2xl font-bold text-[#302019]">
                    Enquiry Received!
                  </h3>
                  <p className="mt-2 text-sm text-[#5C3A2E]">
                    Our café staff has received your message and will reach out to you
                    soon.
                  </p>
                  <button
                    type="button"
                    onClick={() => setEnqSent(false)}
                    className="mt-5 px-6 py-2.5 rounded-full border border-[#EADCC8] text-sm font-medium text-[#5C3A2E] cursor-pointer"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmitEnquiry} className="space-y-4">
                  <div className="mb-2">
                    <span className="font-accent italic text-lg text-[#B77945] flex items-center gap-1.5">
                      <MessageSquare className="w-4 h-4" />
                      Write to Us
                    </span>
                    <h3 className="font-display text-2xl font-bold text-[#302019]">
                      Event & Group Enquiries
                    </h3>
                  </div>

                  {enqError && (
                    <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs">
                      {enqError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input
                      type="text"
                      required
                      value={enqName}
                      onChange={(e) => setEnqName(e.target.value)}
                      placeholder="Your name *"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#FFF7EB]/60 border border-[#EADCC8] text-sm"
                    />
                    <input
                      type="tel"
                      required
                      value={enqPhone}
                      onChange={(e) => setEnqPhone(e.target.value)}
                      placeholder="Phone number *"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#FFF7EB]/60 border border-[#EADCC8] text-sm"
                    />
                  </div>
                  <input
                    type="email"
                    value={enqEmail}
                    onChange={(e) => setEnqEmail(e.target.value)}
                    placeholder="Email (optional)"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FFF7EB]/60 border border-[#EADCC8] text-sm"
                  />
                  <input
                    type="text"
                    required
                    value={enqSubject}
                    onChange={(e) => setEnqSubject(e.target.value)}
                    placeholder="Subject (e.g., Birthday group table for 10) *"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FFF7EB]/60 border border-[#EADCC8] text-sm"
                  />
                  <textarea
                    required
                    rows={3}
                    value={enqMessage}
                    onChange={(e) => setEnqMessage(e.target.value)}
                    placeholder="Share your request or question..."
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FFF7EB]/60 border border-[#EADCC8] text-sm"
                  />
                  <button
                    type="submit"
                    className="w-full py-3.5 rounded-full bg-[#5C3A2E] hover:bg-[#302019] text-[#FFF7EB] font-medium text-sm cursor-pointer"
                  >
                    Submit Enquiry
                  </button>
                </form>
              )
            ) : confirmedReservation ? (
              <div className="text-center py-8 px-4">
                <div className="w-16 h-16 rounded-full bg-[#78866B]/15 text-[#78866B] flex items-center justify-center mx-auto mb-5">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <span className="font-accent italic text-xl text-[#B77945]">
                  {confirmedReservation.reservation_status === 'Confirmed'
                    ? 'Table Confirmed'
                    : 'Reservation Submitted'}
                </span>
                <h3 className="font-display text-3xl font-bold text-[#302019] mt-1">
                  {confirmedReservation.reservation_status === 'Confirmed'
                    ? 'We’re Saving Your Cozy Spot!'
                    : 'Awaiting Staff Confirmation'}
                </h3>
                <p className="mt-3 text-sm text-[#5C3A2E] max-w-md mx-auto leading-relaxed">
                  Thank you,{' '}
                  <strong className="text-[#302019]">
                    {confirmedReservation.customer_name}
                  </strong>
                  . Request for{' '}
                  <strong className="text-[#302019]">
                    {confirmedReservation.number_of_guests} guests
                  </strong>{' '}
                  on{' '}
                  <strong className="text-[#302019]">
                    {confirmedReservation.reservation_date}
                  </strong>{' '}
                  at{' '}
                  <strong className="text-[#302019]">
                    {confirmedReservation.reservation_time.slice(0, 5)}
                  </strong>{' '}
                  is saved with status{' '}
                  <strong>{confirmedReservation.reservation_status}</strong>.
                </p>

                <div className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#FFF7EB] border border-[#EADCC8]">
                  <Sparkles className="w-4 h-4 text-[#B77945]" />
                  <span className="text-xs uppercase tracking-widest text-[#5C3A2E]">
                    Reference:
                  </span>
                  <span className="font-display font-bold text-base text-[#302019]">
                    {confirmedReservation.reservation_number}
                  </span>
                </div>

                <div className="mt-7 flex flex-wrap gap-3 justify-center">
                  <Link
                    to="/customer/dashboard"
                    className="px-6 py-2.5 rounded-full bg-[#5C3A2E] text-[#FFF7EB] text-sm font-medium hover:bg-[#302019]"
                  >
                    View My Reservations
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmedReservation(null);
                      setNotes('');
                    }}
                    className="px-6 py-2.5 rounded-full border border-[#EADCC8] text-sm font-medium text-[#5C3A2E] hover:border-[#B77945] cursor-pointer"
                  >
                    Book Another Table
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="mb-5">
                  <span className="font-accent italic text-lg text-[#B77945]">
                    Live Table Availability
                  </span>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#302019]">
                    Book Your Bliss Corner
                  </h3>
                  <p className="mt-1 text-sm text-[#5C3A2E]/85">
                    Real-time seating capacity checked directly against our Nandanvan
                    floor schedule.
                  </p>
                </div>

                {resError && (
                  <div className="mb-4 p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{resError}</span>
                  </div>
                )}

                <form onSubmit={handleBookTable} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-[#5C3A2E] mb-1.5">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your name"
                        className="w-full px-4 py-2.5 rounded-xl bg-[#FFF7EB]/60 border border-[#EADCC8] text-sm text-[#302019] focus:outline-none focus:border-[#B77945]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#5C3A2E] mb-1.5">
                        Phone Number *
                      </label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="e.g., 98765 43210"
                        className="w-full px-4 py-2.5 rounded-xl bg-[#FFF7EB]/60 border border-[#EADCC8] text-sm text-[#302019] focus:outline-none focus:border-[#B77945]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-[#5C3A2E] mb-1.5">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-[#B77945]" />
                          Preferred Date
                        </span>
                      </label>
                      <input
                        type="date"
                        min={getTodayISTDateString()}
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-[#FFF7EB]/60 border border-[#EADCC8] text-sm text-[#302019] focus:outline-none focus:border-[#B77945]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#5C3A2E] mb-1.5">
                        <span className="inline-flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-[#B77945]" />
                          Party Size
                        </span>
                      </label>
                      <select
                        value={guests}
                        onChange={(e) => setGuests(Number(e.target.value))}
                        className="w-full px-4 py-2.5 rounded-xl bg-[#FFF7EB]/60 border border-[#EADCC8] text-sm text-[#302019] focus:outline-none focus:border-[#B77945]"
                      >
                        {[1, 2, 3, 4, 5, 6, 8, 10, 12].map((n) => (
                          <option key={n} value={n}>
                            {n} {n === 1 ? 'Guest' : 'Guests'}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#5C3A2E] mb-1.5">
                      Time Slot & Live Remaining Capacity
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {(slots.length > 0
                        ? slots
                        : settings.reservation_slots.map((s) => ({
                            slot_time: s,
                            total_capacity: settings.table_capacity,
                            booked_seats: 0,
                            remaining_seats: settings.table_capacity,
                          }))
                      ).map((slotObj) => {
                        const full = slotObj.remaining_seats < guests;
                        const active = timeSlot === slotObj.slot_time;
                        return (
                          <button
                            key={slotObj.slot_time}
                            type="button"
                            disabled={full}
                            onClick={() => setTimeSlot(slotObj.slot_time)}
                            className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                              active
                                ? 'bg-[#302019] text-[#FFF7EB] border-[#302019]'
                                : 'bg-[#FFF7EB]/60 text-[#5C3A2E] border-[#EADCC8] hover:border-[#B77945]'
                            }`}
                          >
                            {slotObj.slot_time}{' '}
                            <span className="opacity-75">
                              ({slotObj.remaining_seats} left)
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#5C3A2E] mb-1.5">
                      Vibe / Occasion
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {OCCASIONS.map((occ) => (
                        <button
                          key={occ}
                          type="button"
                          onClick={() => setOccasion(occ)}
                          className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                            occasion === occ
                              ? 'bg-[#B77945] text-white border-[#B77945]'
                              : 'bg-[#FFF7EB]/60 text-[#5C3A2E] border-[#EADCC8] hover:border-[#B77945]'
                          }`}
                        >
                          {occ}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#5C3A2E] mb-1.5">
                      Special Requests (Optional)
                    </label>
                    <textarea
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Window seat, birthday pastry note, quiet corner..."
                      className="w-full px-4 py-2.5 rounded-xl bg-[#FFF7EB]/60 border border-[#EADCC8] text-sm text-[#302019] focus:outline-none focus:border-[#B77945]"
                    />
                  </div>

                  {user ? (
                    <button
                      type="submit"
                      disabled={resSubmitting}
                      className="w-full py-3.5 rounded-full bg-[#5C3A2E] hover:bg-[#302019] disabled:opacity-60 text-[#FFF7EB] font-medium text-sm tracking-wide shadow-md transition-colors cursor-pointer"
                    >
                      {resSubmitting
                        ? 'Checking Table Capacity…'
                        : 'Submit Table Reservation'}
                    </button>
                  ) : (
                    <Link
                      to="/login"
                      state={{ from: '/#contact' }}
                      className="w-full py-3.5 rounded-full bg-[#302019] hover:bg-[#5C3A2E] text-[#FFF7EB] font-medium text-sm tracking-wide shadow-md transition-colors flex items-center justify-center"
                    >
                      Sign In to Book a Table
                    </Link>
                  )}
                </form>
              </>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
};
