import { Phone, Mail, MessageCircle } from 'lucide-react'

export default function AgentCard({ agent, compact = false }) {
  if (!agent) return null
  const initials = agent.full_name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'A'

  if (compact) {
    return (
      <div className="flex items-center gap-3">
        {agent.avatar_url ? (
          <img src={agent.avatar_url} alt={agent.full_name} className="h-10 w-10 rounded-full object-cover" />
        ) : (
          <div className="h-10 w-10 rounded-full bg-primary text-white flex items-center justify-center font-bold text-sm">
            {initials}
          </div>
        )}
        <div>
          <p className="font-bold text-navy text-sm">{agent.full_name}</p>
          <p className="text-gray-500 text-xs">Agent</p>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
      <div className="flex flex-col items-center text-center mb-4">
        {agent.avatar_url ? (
          <img src={agent.avatar_url} alt={agent.full_name} className="h-20 w-20 rounded-full object-cover border-4 border-primary/20 mb-3" />
        ) : (
          <div className="h-20 w-20 rounded-full bg-primary text-white flex items-center justify-center font-bold text-2xl mb-3 border-4 border-primary/20">
            {initials}
          </div>
        )}
        <h3 className="font-bold text-navy text-lg">{agent.full_name}</h3>
        <p className="text-primary text-sm font-semibold capitalize">{agent.role || 'Agent'}</p>
        {agent.bio && <p className="text-gray-500 text-sm mt-2 line-clamp-3">{agent.bio}</p>}
      </div>

      <div className="space-y-2 border-t border-gray-100 pt-4">
        {agent.phone && (
          <a
            href={`tel:${agent.phone}`}
            className="flex items-center gap-2 text-sm text-gray-600 hover:text-primary transition-colors"
          >
            <Phone size={15} className="text-primary" /> {agent.phone}
          </a>
        )}
        {agent.email && (
          <a
            href={`mailto:${agent.email}`}
            className="flex items-center gap-2 text-sm text-gray-600 hover:text-primary transition-colors"
          >
            <Mail size={15} className="text-primary" /> {agent.email}
          </a>
        )}
        {agent.phone && (
          <a
            href={`https://wa.me/${agent.phone?.replace(/\D/g, '')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full mt-3 py-2 rounded-lg bg-green-500 hover:bg-green-600 text-white text-sm font-semibold transition-colors"
          >
            <MessageCircle size={15} /> WhatsApp
          </a>
        )}
      </div>
    </div>
  )
}
