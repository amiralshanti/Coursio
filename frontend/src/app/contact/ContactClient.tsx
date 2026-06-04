'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import {
  Mail,
  MessageSquare,
  Clock,
  Send,
  MapPin,
  Phone,
  Globe,
  Headphones,
  ArrowRight,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '@/lib/api';

const topics = [
  'General Inquiry',
  'Account Issue',
  'Payment & Refund',
  'Course Content',
  'Technical Problem',
  'Instructor Support',
  'Partnership',
  'Other',
];

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', topic: '', message: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.topic || !form.message) {
      toast.error('Please fill in all fields');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/contact', {
        name: form.name,
        email: form.email,
        subject: form.topic,
        message: form.message,
      });
      toast.success("Message sent! We'll get back to you within 24 hours.");
      setForm({ name: '', email: '', topic: '', message: '' });
      setSent(true);
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ||
        'Failed to send message. Please try again.';
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Header */}
      <section className="bg-[#1E73FF]/5 border-b border-[#1E73FF]/10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 bg-[#1E73FF]/10 rounded-full text-sm font-medium text-[#1E73FF] mb-5">
            <Headphones className="w-4 h-4" />
            We&apos;re here to help
          </span>
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 tracking-tight mb-4">
            Get in Touch
          </h1>
          <p className="text-gray-500 text-lg max-w-xl mx-auto leading-relaxed">
            Have a question, feedback, or need assistance? Our team is ready to help
            you make the most of your learning journey.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        {/* Back link */}
        <div className="mb-10">
          <Link
            href="/"
            className="text-sm text-[#1E73FF] hover:text-[#1A65E0] font-medium transition-colors"
          >
            &larr; Back to Home
          </Link>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Contact Info Sidebar */}
          <div className="space-y-5">
            <div className="bg-white border border-[#1E73FF]/10 rounded-2xl p-6 hover:shadow-md transition-shadow">
              <div className="w-11 h-11 rounded-xl bg-[#1E73FF]/10 flex items-center justify-center mb-4">
                <Mail className="w-5 h-5 text-[#1E73FF]" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">Email Us</h3>
              <p className="text-sm text-gray-500 mb-3">For general inquiries and support</p>
              <a
                href="mailto:support@coursio.com"
                className="inline-flex items-center gap-1.5 text-sm text-[#1E73FF] font-medium hover:text-[#1A65E0] transition-colors"
              >
                support@coursio.com
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="bg-white border border-[#1E73FF]/10 rounded-2xl p-6 hover:shadow-md transition-shadow">
              <div className="w-11 h-11 rounded-xl bg-[#1E73FF]/10 flex items-center justify-center mb-4">
                <MessageSquare className="w-5 h-5 text-[#1E73FF]" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">Help Center</h3>
              <p className="text-sm text-gray-500 mb-3">Browse FAQs and common solutions</p>
              <Link
                href="/help"
                className="inline-flex items-center gap-1.5 text-sm text-[#1E73FF] font-medium hover:text-[#1A65E0] transition-colors"
              >
                Visit Help Center
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="bg-white border border-[#1E73FF]/10 rounded-2xl p-6 hover:shadow-md transition-shadow">
              <div className="w-11 h-11 rounded-xl bg-[#1E73FF]/10 flex items-center justify-center mb-4">
                <Clock className="w-5 h-5 text-[#1E73FF]" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">Response Time</h3>
              <p className="text-sm text-gray-500">
                We typically respond within{' '}
                <span className="font-medium text-gray-700">24 hours</span> on business
                days.
              </p>
            </div>

            <div className="bg-white border border-[#1E73FF]/10 rounded-2xl p-6 hover:shadow-md transition-shadow">
              <div className="w-11 h-11 rounded-xl bg-[#1E73FF]/10 flex items-center justify-center mb-4">
                <Phone className="w-5 h-5 text-[#1E73FF]" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">Phone</h3>
              <p className="text-sm text-gray-500 mb-3">Mon – Fri, 9:00 AM – 6:00 PM EST</p>
              <a
                href="tel:+18001234567"
                className="inline-flex items-center gap-1.5 text-sm text-[#1E73FF] font-medium hover:text-[#1A65E0] transition-colors"
              >
                +1 (800) 123-4567
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-2">
            {sent ? (
              <div className="bg-white border border-green-200 rounded-2xl shadow-sm p-10 text-center">
                <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-5">
                  <Send className="w-7 h-7 text-green-600" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Message Sent!</h2>
                <p className="text-gray-500 mb-6">Thanks for reaching out. We&apos;ll get back to you within 24-48 hours.</p>
                <button
                  onClick={() => setSent(false)}
                  className="text-sm text-[#1E73FF] font-medium hover:text-[#1A65E0] transition-colors"
                >
                  Send another message
                </button>
              </div>
            ) : (
            <form
              onSubmit={handleSubmit}
              className="bg-white border border-[#1E73FF]/10 rounded-2xl shadow-sm p-7 sm:p-10"
            >
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                  Send us a message
                </h2>
                <p className="text-gray-500">
                  Fill out the form below and we&apos;ll get back to you as soon as
                  possible.
                </p>
              </div>

              <div className="grid sm:grid-cols-2 gap-5 mb-5">
                <div>
                  <label
                    htmlFor="name"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Full Name
                  </label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="John Doe"
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm bg-gray-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1E73FF]/20 focus:border-[#1E73FF] transition-all placeholder:text-gray-400"
                  />
                </div>
                <div>
                  <label
                    htmlFor="email"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Email Address
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm bg-gray-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1E73FF]/20 focus:border-[#1E73FF] transition-all placeholder:text-gray-400"
                  />
                </div>
              </div>

              <div className="mb-5">
                <label
                  htmlFor="topic"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Topic
                </label>
                <select
                  id="topic"
                  name="topic"
                  value={form.topic}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm bg-gray-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1E73FF]/20 focus:border-[#1E73FF] transition-all text-gray-700"
                >
                  <option value="">Select a topic...</option>
                  {topics.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mb-8">
                <label
                  htmlFor="message"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Message
                </label>
                <textarea
                  id="message"
                  name="message"
                  value={form.message}
                  onChange={handleChange}
                  rows={6}
                  placeholder="Tell us how we can help..."
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm bg-gray-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1E73FF]/20 focus:border-[#1E73FF] transition-all resize-none placeholder:text-gray-400"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2.5 px-8 py-3 bg-[#1E73FF] text-white rounded-xl text-sm font-semibold hover:bg-[#1A65E0] shadow-sm hover:shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                <Send className="w-4 h-4" />
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
            )}
          </div>
        </div>

        {/* Offices Section */}
        <section className="mt-20">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3">
              Our Offices
            </h2>
            <p className="text-gray-500 max-w-xl mx-auto">
              Visit us or reach out to the office nearest to you.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-white border border-[#1E73FF]/10 rounded-2xl p-6 hover:shadow-md transition-shadow group">
              <div className="w-11 h-11 rounded-xl bg-[#1E73FF]/10 flex items-center justify-center mb-4 group-hover:bg-[#1E73FF] transition-colors">
                <MapPin className="w-5 h-5 text-[#1E73FF] group-hover:text-white transition-colors" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">San Francisco</h3>
              <p className="text-sm text-gray-500 leading-relaxed mb-3">
                100 Market Street, Suite 400
                <br />
                San Francisco, CA 94105
              </p>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#1E73FF] bg-[#1E73FF]/5 px-2.5 py-1 rounded-full">
                <Globe className="w-3 h-3" />
                Headquarters
              </span>
            </div>

            <div className="bg-white border border-[#1E73FF]/10 rounded-2xl p-6 hover:shadow-md transition-shadow group">
              <div className="w-11 h-11 rounded-xl bg-[#1E73FF]/10 flex items-center justify-center mb-4 group-hover:bg-[#1E73FF] transition-colors">
                <MapPin className="w-5 h-5 text-[#1E73FF] group-hover:text-white transition-colors" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">London</h3>
              <p className="text-sm text-gray-500 leading-relaxed mb-3">
                25 Old Broad Street
                <br />
                London, EC2N 1HN
              </p>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-gray-500 bg-gray-100 px-2.5 py-1 rounded-full">
                <Globe className="w-3 h-3" />
                EMEA Office
              </span>
            </div>

            <div className="bg-white border border-[#1E73FF]/10 rounded-2xl p-6 hover:shadow-md transition-shadow group">
              <div className="w-11 h-11 rounded-xl bg-[#1E73FF]/10 flex items-center justify-center mb-4 group-hover:bg-[#1E73FF] transition-colors">
                <MapPin className="w-5 h-5 text-[#1E73FF] group-hover:text-white transition-colors" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">Singapore</h3>
              <p className="text-sm text-gray-500 leading-relaxed mb-3">
                1 Raffles Place, Tower 2
                <br />
                Singapore, 048616
              </p>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-gray-500 bg-gray-100 px-2.5 py-1 rounded-full">
                <Globe className="w-3 h-3" />
                APAC Office
              </span>
            </div>
          </div>

          {/* Map Placeholder */}
          <div className="mt-8 rounded-2xl overflow-hidden border border-[#1E73FF]/10 bg-[#1E73FF]/5 h-64 sm:h-80 flex items-center justify-center">
            <div className="text-center">
              <MapPin className="w-10 h-10 text-[#1E73FF]/30 mx-auto mb-3" />
              <p className="text-sm font-medium text-gray-400">Interactive map</p>
              <p className="text-xs text-gray-400 mt-1">
                Connect a maps provider to display locations
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
