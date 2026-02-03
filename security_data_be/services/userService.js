import userModel from "../model/userModel.js";

export const getUserById = (id) => userModel.findById(id).select(
  "fullName email roles status phone emailVerified createdAt"
);;

// get all users
export const getAllUsers = () => userModel.find().select(
  "fullName email roles status phone emailVerified createdAt"
);

// update user
export const updateUser = (id, data) =>
  userModel.findByIdAndUpdate(id, data, { new: true });

// delete user
export const deleteUser = (id) =>
  userModel.findByIdAndDelete(id);

// toggle user lock
export const toggleUserLock = async (id) => {
  const user = await userModel.findById(id);
  if (!user) throw new Error("User not found");

  user.status = user.status === "active" ? "locked" : "active";
  await user.save();

  return user;
};

// update user roles
export const updateUserRoles = async (id, roles) => {
  const user = await userModel.findByIdAndUpdate(
    id,
    { roles },
    { new: true }
  );

  if (!user) throw new Error("User not found");
  return user;
};