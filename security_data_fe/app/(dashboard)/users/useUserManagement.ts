/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from "react";
import { User, CreateUserInput } from "@/lib/types";
import { useAuth } from "@/context/AuthContext";
import { useUsers } from "@/lib/hooks/useUsers";

export function useUserManagement() {
    const { user: currentUser } = useAuth();
    const isAdmin = !!currentUser?.roles.includes("admin");

    const {
        users,
        loading,
        createUser,
        deleteUser,
        updateUser,
        toggleUserLock,
    } = useUsers();

    const [search, setSearch] = useState("");
    const [toast, setToast] = useState<{
        message: string;
        type: "success" | "error";
    } | null>(null);

    // Modal states
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [userToDelete, setUserToDelete] = useState<User | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const showToast = (
        message: string,
        type: "success" | "error" = "success",
    ) => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    };

    const handleAction = (action: () => Promise<void> | void) => {
        if (!isAdmin) {
            showToast(
                "Từ chối truy cập: Chỉ quản trị viên mới có quyền thực hiện hành động này",
                "error",
            );
            return;
        }
        return action();
    };

    const filteredUsers = users.filter((u) => {
        const k = search.toLowerCase().trim();
        if (!k) return true;
        return (
            u.fullName?.toLowerCase().includes(k) ||
            u.email?.toLowerCase().includes(k)
        );
    });

    const actions = {
        onCreateUser: async (data: CreateUserInput & { password?: string }) => {
            await handleAction(async () => {
                try {
                    await createUser(data as any);
                    showToast("Người dùng đã được tạo thành công");
                    setIsAddModalOpen(false);
                } catch (err) {
                    showToast("Tạo người dùng thất bại", "error");
                    throw err;
                }
            });
        },

        onUpdateUser: async (id: string, data: Partial<User>) => {
            await handleAction(async () => {
                try {
                    await updateUser(id, data);
                    showToast("Cập nhật người dùng thành công");
                    setIsEditModalOpen(false);
                    setEditingUser(null);
                } catch (err) {
                    showToast("Cập nhật người dùng thất bại", "error");
                    throw err;
                }
            });
        },

        onDeleteUser: async (id: string) => {
            // Find the user to get their name
            const user = users.find(u => u._id === id);
            if (user) {
                setUserToDelete(user);
                setIsDeleteConfirmOpen(true);
            }
        },

        confirmDeleteUser: async () => {
            if (!userToDelete) return;

            await handleAction(async () => {
                try {
                    setIsDeleting(true);
                    await deleteUser(userToDelete._id);
                    showToast("Người dùng đã được xóa thành công");
                    setIsDeleteConfirmOpen(false);
                    setUserToDelete(null);
                } catch (err) {
                    console.log(err)
                    showToast("Xóa người dùng thất bại", "error");
                } finally {
                    setIsDeleting(false);
                }
            });
        },

        cancelDeleteUser: () => {
            setIsDeleteConfirmOpen(false);
            setUserToDelete(null);
        },

        onToggleLock: async (id: string, currentStatus?: string) => {
            await handleAction(async () => {
                try {
                    await toggleUserLock(id);
                    showToast(currentStatus === "active" ? "Đã khóa người dùng" : "Đã mở khóa người dùng");
                } catch (err) {
                    console.log(err);
                    showToast("Cập nhật trạng thái người dùng thất bại", "error");
                }
            });
        },

        openEditModal: (user: User) => {
            if (!isAdmin) {
                showToast("Không có quyền truy cập", "error");
                return;
            }
            setEditingUser(user);
            setIsEditModalOpen(true);
        },

        closeEditModal: () => {
            setIsEditModalOpen(false);
            setEditingUser(null);
        },

        openAddModal: () => {
            if (!isAdmin) {
                showToast("Không có quyền truy cập", "error");
                return;
            }
            setIsAddModalOpen(true);
        },

        closeAddModal: () => {
            setIsAddModalOpen(false);
        }
    };

    return {
        users: filteredUsers,
        loading,
        search,
        setSearch,
        toast,
        isAdmin,
        showToast,
        isAddModalOpen,
        isEditModalOpen,
        editingUser,
        isDeleteConfirmOpen,
        userToDelete,
        isDeleting,
        actions,
    };
}
