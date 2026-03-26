import React, { useState } from 'react';
import { Mail, Phone, Send, MapPin } from 'lucide-react';

const ContactSection: React.FC = () => {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [sent, setSent] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <section id="contact" className="py-4 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-6">
          <span className="inline-block bg-emerald-100 text-emerald-700 text-sm font-semibold px-4 py-1.5 rounded-full mb-4">
            Get In Touch
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-4">
            Let’s Connect With You
          </h2>
          <p className="text-gray-500 max-w-lg mx-auto text-lg">
            Questions, partnership inquiries, or just saying hello — we're here.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[1fr_1.2fr] gap-10 items-start">
          {/* Contact Info */}
          <div className="space-y-8">
            {[
              {
                icon: Mail,
                title: 'Email Us',
                value: 'freshfruits.noida12@gmail.com',
                sub: "We'll reply within 24 hours",
                color: 'bg-emerald-100 text-emerald-600',
              },
              {
                icon: Phone,
                title: 'Call Us',
                value: '+91 98765 43210',
                sub: 'Mon–Sat, 9am–8pm',
                color: 'bg-blue-100 text-blue-600',
              },
              {
                icon: MapPin,
                title: 'Our HQ',
                value: 'Noida Sector-12, Fresh Fruit Shop',
                sub: 'Serving across Noida & nearby areas',
                color: 'bg-purple-100 text-purple-600',
              },
            ].map((info) => (
              <div key={info.title} className="flex items-start gap-5 hover:translate-x-1 transition-transform duration-300 group cursor-default">
                <div className={`p-3 rounded-xl ${info.color} flex-shrink-0 group-hover:scale-110 transition-transform duration-300`}>
                  <info.icon className="w-6 h-6" />
                </div>
                <div>
                  <div className="font-bold text-gray-900 text-lg">{info.title}</div>
                  <div className="text-gray-700 font-medium">{info.value}</div>
                  <div className="text-sm text-gray-400">{info.sub}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Contact Form */}
          <div className="bg-white rounded-3xl shadow-xl shadow-green-900/5 p-8 border border-gray-100">
            {sent ? (
              <div className="flex flex-col items-center justify-center h-full text-center py-10">
                <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mb-4">
                  <Send className="w-8 h-8 text-emerald-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Message Sent!</h3>
                <p className="text-gray-500">Thanks for reaching out. We'll get back to you soon.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Your Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    required
                    placeholder="John Doe"
                    className="w-full px-4 py-3 bg-gray-50/50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-400 focus:border-green-400 outline-none transition-all placeholder:text-gray-400"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    required
                    placeholder="john@example.com"
                    className="w-full px-4 py-3 bg-gray-50/50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-400 focus:border-green-400 outline-none transition-all placeholder:text-gray-400"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Message
                  </label>
                  <textarea
                    name="message"
                    value={form.message}
                    onChange={handleChange}
                    required
                    rows={4}
                    placeholder="Tell us how we can help..."
                    className="w-full px-4 py-3 bg-gray-50/50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-400 focus:border-green-400 outline-none transition-all resize-none placeholder:text-gray-400"
                  />
                </div>
                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full flex items-center justify-center gap-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold py-4 rounded-full transition-all duration-300 shadow-xl shadow-green-100 hover:scale-[1.02] active:scale-95 group"
                  >
                    <Send className="w-5 h-5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                    <span className="text-lg">Send Message</span>
                  </button>
                  <p className="text-sm text-center text-gray-500 mt-4 font-medium italic">
                    "We reply within 24 hours"
                  </p>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
