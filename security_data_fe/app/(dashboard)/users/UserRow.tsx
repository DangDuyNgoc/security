import { motion } from "framer-motion";
import { User } from "@/lib/types";
import { Edit2, Lock, Trash2, User as UserIcon } from "lucide-react";

interface UserRowProps {
  user: User;
  index: number;
  isAdmin: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onToggleLock: () => void;
}

export function UserRow({
  user,
  index,
  isAdmin,
  onEdit,
  onDelete,
  onToggleLock,
}: UserRowProps) {
  const getRoleBadge = (roles: string[]) => {
    const role = roles?.[0]?.toLowerCase();
    switch (role) {
      case "admin":
        return "bg-soc-blue/10 text-soc-blue border-soc-blue/30";
      case "principal":
        return "bg-purple-500/10 text-purple-400 border-purple-500/30";
      case "teacher":
        return "bg-emerald-500/10 text-emerald-400 border-emerald-500/30";
      default:
        return "bg-gray-500/10 text-gray-400 border-gray-500/30";
    }
  };

  return (
    <motion.tr
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.1 }}
      className="group hover:bg-white/5 transition-colors"
    >
      <td className="px-4 py-4">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded bg-white/5 flex items-center justify-center text-soc-slate group-hover:text-white transition-colors">
            <UserIcon className="w-4 h-4" />
          </div>
          <div>
            <div className="font-medium text-white">{user.fullName}</div>
            <div className="text-xs text-soc-slate font-mono lowercase">
              {user.email}
            </div>
          </div>
        </div>
      </td>
      <td className="px-4 py-4">
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded text-xs font-medium border uppercase ${getRoleBadge(user.roles)}`}
        >
          {user.roles?.[0] === 'admin' ? 'Quản trị viên' :
            user.roles?.[0] === 'principal' ? 'Hiệu trưởng' :
              user.roles?.[0] === 'teacher' ? 'Giáo viên' :
                user.roles?.[0] === 'student' ? 'Học sinh' : 
                 user.roles?.[0] === 'department' ? 'Khoa' : 
                  user.roles?.[0] === 'unit' ? 'Phòng' :
                 (user.roles?.[0] || 'N/A')}
        </span>
      </td>
      <td className="px-4 py-4">
        <div className="flex items-center space-x-2">
          <span
            className={`w-2 h-2 rounded-full ${user.status === "active" ? "bg-emerald-500 animate-pulse" : "bg-red-500"}`}
          />
          <span
            className={`text-sm capitalize ${user.status === "active" ? "text-emerald-400" : "text-red-400"}`}
          >
            {user.status === 'active' ? 'Hoạt động' :
              user.status === 'locked' ? 'Bị khóa' :
                user.status === 'disabled' ? 'Vô hiệu hóa' : (user.status || 'unknown')}
          </span>
        </div>
      </td>
      <td className="px-4 py-4 text-sm text-soc-slate font-mono">
        {user.email}
      </td>
      <td className="px-4 py-4 text-right">
        <div className="flex items-center justify-end space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            disabled={!isAdmin}
            onClick={onEdit}
            className={`p-1.5 rounded transition-colors
                ${isAdmin
                ? "hover:bg-soc-blue/10 text-soc-slate hover:text-soc-blue"
                : "opacity-40 cursor-not-allowed"
              }`}
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            disabled={!isAdmin}
            onClick={onToggleLock}
            className={`p-1.5 rounded transition-colors
                ${isAdmin
                ? "hover:bg-amber-500/10 text-soc-slate hover:text-amber-500"
                : "opacity-40 cursor-not-allowed"
              }`}
          >
            <Lock className="w-4 h-4" />
          </button>
          <button
            disabled={!isAdmin}
            onClick={onDelete}
            className={`p-1.5 rounded transition-colors
                ${isAdmin
                ? "hover:bg-red-500/10 text-soc-slate hover:text-red-500"
                : "opacity-40 cursor-not-allowed"
              }`}
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </td>
    </motion.tr>
  );
}
