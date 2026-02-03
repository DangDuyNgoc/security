import { User } from "@/lib/types";
import { UserRow } from "./UserRow";

interface UserTableProps {
  users: User[];
  isAdmin: boolean;
  onEdit: (user: User) => void;
  onDelete: (id: string) => void;
  onToggleLock: (id: string, status?: string) => void;
  loading?: boolean;
}

export function UserTable({
  users,
  isAdmin,
  onEdit,
  onDelete,
  onToggleLock,
  loading,
}: UserTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-white/10 text-xs font-mono text-soc-slate uppercase tracking-wider">
            <th className="px-4 py-3">Họ và tên</th>
            <th className="px-4 py-3">Vai trò</th>
            <th className="px-4 py-3">Trạng thái</th>
            <th className="px-4 py-3">Email</th>
            <th className="px-4 py-3 text-right">Thao tác</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {users.map((user, index) => (
            <UserRow
              key={user._id}
              user={user}
              index={index}
              isAdmin={isAdmin}
              onEdit={() => onEdit(user)}
              onDelete={() => onDelete(user._id)}
              onToggleLock={() => onToggleLock(user._id, user.status)}
            />
          ))}
        </tbody>
      </table>
      {users.length === 0 && !loading && (
        <div className="py-20 text-center text-soc-slate font-mono text-sm uppercase">
          Không tìm thấy người dùng phù hợp
        </div>
      )}
    </div>
  );
}
