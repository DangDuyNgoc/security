"use client";

import React from "react";
import { Plus } from "lucide-react";
import { CyberCard } from "@/components/ui/CyberCard";
import { MatrixText } from "@/components/ui/MatrixText";
import { useUserManagement } from "./useUserManagement";
import { UserSearch } from "./UserSearch";
import { UserTable } from "./UserTable";
import { UserToast } from "./UserToast";
import { AddUserModal } from "@/components/users/AddUserModal";
import { EditUserModal } from "@/components/users/EditUserModal";
import { ConfirmDeleteModal } from "@/components/modals/ConfirmDeleteModal";

export default function UserManagement() {
  const {
    users,
    loading,
    search,
    setSearch,
    toast,
    isAdmin,
    isAddModalOpen,
    isEditModalOpen,
    isDeleteConfirmOpen,
    editingUser,
    userToDelete,
    isDeleting,
    actions,
  } = useUserManagement();

  return (
    <div className="p-6 space-y-6 min-h-screen bg-soc-bg text-white">
      <header className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold font-mono tracking-wider mb-2">
            <MatrixText text="QUẢN LÝ NGƯỜI DÙNG" />
          </h1>
          <p className="text-soc-slate text-sm">
            Quản lý quyền truy cập và vai trò người dùng
          </p>
        </div>
        <button
          disabled={!isAdmin}
          onClick={actions.openAddModal}
          className={`flex items-center px-4 py-2 rounded transition-all duration-300 group
             ${isAdmin
              ? "bg-soc-blue/10 text-soc-blue border border-soc-blue/50 hover:bg-soc-blue/20 hover:shadow-[0_0_15px_rgba(0,212,255,0.3)]"
              : "bg-white/5 text-soc-slate border border-white/10 opacity-50 cursor-not-allowed"
            }`}
        >
          <Plus className="w-4 h-4 mr-2 group-hover:rotate-90 transition-transform" />
          <span className="font-mono text-sm font-bold">THÊM NGƯỜI DÙNG</span>
        </button>
      </header>

      <CyberCard title="Danh sách người dùng" className="min-h-[600px]">
        <UserSearch value={search} onChange={setSearch} />
        <UserTable
          users={users}
          isAdmin={isAdmin}
          onEdit={actions.openEditModal}
          onDelete={actions.onDeleteUser}
          onToggleLock={actions.onToggleLock}
          loading={loading}
        />
      </CyberCard>

      <AddUserModal
        isOpen={isAddModalOpen}
        onClose={actions.closeAddModal}
        onCreate={actions.onCreateUser}
      />

      <EditUserModal
        user={editingUser}
        isOpen={isEditModalOpen}
        onClose={actions.closeEditModal}
        onUpdate={actions.onUpdateUser}
      />

      <ConfirmDeleteModal
        isOpen={isDeleteConfirmOpen}
        title="XÁC NHẬN XÓA"
        message="Bạn có chắc chắn muốn xóa người dùng này? Hành động này không thể hoàn tác."
        itemName={userToDelete?.fullName}
        onConfirm={actions.confirmDeleteUser}
        onCancel={actions.cancelDeleteUser}
        loading={isDeleting}
      />

      <UserToast toast={toast} />
    </div>
  );
}
