import { motion } from 'framer-motion'
import { Edit2, Trash2, Eye, EyeOff } from 'lucide-react'
import Badge from '../ui/Badge'

export default function TeamMemberCard({ member, onEdit, onDelete, onToggleVisibility }) {
  const initials = member.full_name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U'

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-shadow"
    >
      <div className="flex items-start gap-4">
        {member.avatar_url ? (
          <img src={member.avatar_url} alt={member.full_name} className="h-14 w-14 rounded-full object-cover flex-shrink-0 border-2 border-gray-100" />
        ) : (
          <div className="h-14 w-14 rounded-full bg-primary text-white flex items-center justify-center font-bold text-xl flex-shrink-0">
            {initials}
          </div>
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-bold text-navy truncate">{member.full_name}</h3>
            <Badge variant={member.role === 'admin' ? 'primary' : 'info'} size="xs">
              {member.role}
            </Badge>
          </div>
          <p className="text-gray-500 text-sm truncate">{member.email}</p>
          {member.phone && <p className="text-gray-400 text-xs mt-0.5">{member.phone}</p>}
          {!member.is_visible_on_team_page && (
            <Badge variant="warning" size="xs" className="mt-1">Hidden from Team Page</Badge>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 mt-4 pt-4 border-t border-gray-100">
        <button
          onClick={() => onToggleVisibility(member)}
          title={member.is_visible_on_team_page ? 'Hide from team page' : 'Show on team page'}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg text-gray-600 hover:bg-gray-100 transition-colors"
        >
          {member.is_visible_on_team_page ? <Eye size={13} /> : <EyeOff size={13} />}
          {member.is_visible_on_team_page ? 'Visible' : 'Hidden'}
        </button>
        <button
          onClick={() => onEdit(member)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg text-blue-600 hover:bg-blue-50 transition-colors ml-auto"
        >
          <Edit2 size={13} /> Edit
        </button>
        <button
          onClick={() => onDelete(member)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg text-red-500 hover:bg-red-50 transition-colors"
        >
          <Trash2 size={13} /> Delete
        </button>
      </div>
    </motion.div>
  )
}
