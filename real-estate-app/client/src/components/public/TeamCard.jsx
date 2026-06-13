import { motion } from 'framer-motion'
import { Phone, Mail, Facebook, Twitter, Linkedin, Instagram } from 'lucide-react'

export default function TeamCard({ member, dark = false }) {
  const initials = member.full_name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'A'

  return (
    <motion.div
      whileHover={{ y: -6 }}
      transition={{ type: 'spring', stiffness: 300 }}
      className={`rounded-2xl overflow-hidden shadow-md transition-shadow hover:shadow-xl ${dark ? 'bg-white/10 text-white' : 'bg-white'}`}
    >
      <div className="relative h-56 overflow-hidden bg-gray-100">
        {member.avatar_url ? (
          <img
            src={member.avatar_url}
            alt={member.full_name}
            loading="lazy"
            className="w-full h-full object-cover object-top"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-primary/10">
            <div className="h-20 w-20 rounded-full bg-primary text-white flex items-center justify-center font-bold text-3xl">
              {initials}
            </div>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 hover:opacity-100 transition-opacity flex items-end justify-center pb-4 gap-3">
          {[
            { icon: <Facebook size={14} />, href: '#' },
            { icon: <Twitter size={14} />, href: '#' },
            { icon: <Linkedin size={14} />, href: '#' },
            { icon: <Instagram size={14} />, href: '#' }
          ].map((s, i) => (
            <a key={i} href={s.href}
              className="h-8 w-8 rounded-full bg-white text-navy flex items-center justify-center hover:bg-primary hover:text-white transition-colors">
              {s.icon}
            </a>
          ))}
        </div>
      </div>

      <div className={`p-5 text-center ${dark ? '' : ''}`}>
        <h3 className={`font-bold text-lg mb-0.5 ${dark ? 'text-white' : 'text-navy'}`}>
          {member.full_name}
        </h3>
        <p className="text-primary text-sm font-semibold capitalize mb-2">{member.role || 'Agent'}</p>
        {member.bio && (
          <p className={`text-sm line-clamp-2 mb-3 ${dark ? 'text-gray-300' : 'text-gray-500'}`}>
            {member.bio}
          </p>
        )}
        <div className={`flex items-center justify-center gap-4 pt-3 border-t ${dark ? 'border-white/10' : 'border-gray-100'}`}>
          {member.phone && (
            <a href={`tel:${member.phone}`} className={`flex items-center gap-1.5 text-xs font-semibold hover:text-primary transition-colors ${dark ? 'text-gray-300' : 'text-gray-500'}`}>
              <Phone size={13} className="text-primary" /> Call
            </a>
          )}
          {member.email && (
            <a href={`mailto:${member.email}`} className={`flex items-center gap-1.5 text-xs font-semibold hover:text-primary transition-colors ${dark ? 'text-gray-300' : 'text-gray-500'}`}>
              <Mail size={13} className="text-primary" /> Email
            </a>
          )}
        </div>
      </div>
    </motion.div>
  )
}
